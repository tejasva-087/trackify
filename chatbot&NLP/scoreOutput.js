import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TESTSET, CATEGORIES } from "./testsets.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const IN_DIR = process.env.INPUT_DIR
  ? path.resolve(process.env.INPUT_DIR)
  : path.join(HERE, "results", "raw-outputs");
const OUT_DIR = process.env.OUT_DIR
  ? path.resolve(process.env.OUT_DIR)
  : path.join(HERE, "results", "scores");
const BACKENDS = (process.env.BACKENDS ?? "nlp,openai,qwen,gemini")
  .split(",")
  .map((s) => s.trim());
const FILES = {
  nlp: "nlp-libraries.json",
  openai: "openai-gpt-oss.json",
  qwen: "qwen.json",
  gemini: "gemini.json",
};
const TITLE_THRESHOLD = 0.5; // token overlap coefficient needed to match a predicted title to a gold title

// ---------- normalisation of model output (same rules as the app's normaliser) ----------
const toIST = (d) =>
  new Date(d.getTime() + 330 * 60_000).toISOString().slice(0, 19) + "+05:30";
function ensureIST(v) {
  if (!v) return undefined;
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; // date-only (all-day)
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(s)) {
    const d = new Date(s);
    return isNaN(d.getTime()) ? s : toIST(d);
  } // other offsets -> IST
  return s.slice(0, 19) + "+05:30"; // naive -> assumed IST
}
const normEvent = (e) => ({
  title: String(e?.title ?? "").trim(),
  start: ensureIST(e?.start),
  end: ensureIST(e?.end),
  allDay: !!e?.allDay,
  daysOfWeek:
    Array.isArray(e?.daysOfWeek) && e.daysOfWeek.length
      ? e.daysOfWeek.map(Number)
      : null,
  startTime: e?.startTime ?? null,
  endTime: e?.endTime ?? null,
});

// ---------- matching helpers ----------
const STOP = new Set([
  "the",
  "a",
  "an",
  "with",
  "on",
  "at",
  "to",
  "for",
  "and",
  "my",
  "of",
  "in",
  "every",
  "this",
  "next",
]);
const tokens = (s) =>
  new Set(
    (
      String(s)
        .toLowerCase()
        .match(/[a-z0-9]+/g) ?? []
    ).filter((t) => !STOP.has(t)),
  );
function sim(a, b) {
  const A = tokens(a),
    B = tokens(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  A.forEach((t) => B.has(t) && inter++);
  return inter / Math.min(A.size, B.size);
}
const isRec = (x) => Array.isArray(x.daysOfWeek) && x.daysOfWeek.length > 0;
const sameSet = (a = [], b = []) =>
  a.length === b.length && a.every((x) => b.includes(x));
const normTime = (t) =>
  t ? String(t).trim().slice(0, 5).padStart(5, "0") : "";
const anchorMatch = (g, p) =>
  isRec(g)
    ? isRec(p) && g.daysOfWeek.some((d) => p.daysOfWeek.includes(d))
    : !isRec(p) && !!p.start && p.start.slice(0, 10) === g.start.slice(0, 10);
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fmtGold = (g) =>
  isRec(g)
    ? `${g.title} [${g.daysOfWeek.map((d) => DAYS[d]).join("/")} ${g.startTime}-${g.endTime}]`
    : g.allDay
      ? `${g.title} [${g.start.slice(0, 10)} all day]`
      : `${g.title} [${g.start.slice(0, 16).replace("T", " ")} - ${g.end.slice(11, 16)}${g.lenient ? ", date only" : ""}]`;
const fmtPred = (p) =>
  isRec(p)
    ? `${p.title} [${p.daysOfWeek.map((d) => DAYS[d]).join("/")} ${p.startTime}-${p.endTime}]`
    : p.allDay
      ? `${p.title} [${(p.start ?? "?").slice(0, 10)} all day]`
      : `${p.title} [${(p.start ?? "?").slice(0, 16).replace("T", " ")} - ${(p.end ?? "?").slice(11, 16)}]`;

const zero = () => ({
  gold: 0,
  pred: 0,
  tp: 0,
  startEnd: 0,
  allDay: 0,
  recur: 0,
});
const add = (c, r) => {
  for (const k of Object.keys(c)) c[k] += r[k];
};

// Score ONE call's events against the gold events of that input.
function scoreRecord(golds, preds) {
  const r = {
    gold: golds.length,
    pred: preds.length,
    tp: 0,
    startEnd: 0,
    allDay: 0,
    recur: 0,
    issues: [],
  };
  const cands = [];
  golds.forEach((g, gi) =>
    preds.forEach((p, pi) => {
      if (!anchorMatch(g, p)) return;
      const s = sim(g.title, p.title);
      if (s >= TITLE_THRESHOLD) cands.push({ gi, pi, s });
    }),
  );
  cands.sort((a, b) => b.s - a.s);
  const gu = new Set(),
    pu = new Set();
  for (const { gi, pi } of cands) {
    if (gu.has(gi) || pu.has(pi)) continue;
    gu.add(gi);
    pu.add(pi);
    const g = golds[gi],
      p = preds[pi];
    r.tp++;
    let startOk, endOk;
    if (isRec(g)) {
      startOk = normTime(p.startTime) === g.startTime;
      endOk = normTime(p.endTime) === g.endTime;
    } else if (g.allDay || g.lenient) {
      startOk = true;
      endOk = true;
    } else {
      startOk = p.start?.slice(0, 16) === g.start.slice(0, 16);
      endOk = p.end?.slice(0, 16) === g.end.slice(0, 16);
    }
    const allDayOk = g.lenient || p.allDay === !!g.allDay;
    const recurOk = sameSet(g.daysOfWeek ?? [], p.daysOfWeek ?? []);
    if (startOk && endOk) r.startEnd++;
    else r.issues.push(`WRONG TIME: expected ${fmtGold(g)}, got ${fmtPred(p)}`);
    if (allDayOk) r.allDay++;
    else
      r.issues.push(
        `WRONG ALL-DAY FLAG: ${g.title} expected ${!!g.allDay}, got ${p.allDay}`,
      );
    if (recurOk) r.recur++;
    else
      r.issues.push(
        `WRONG RECURRENCE: ${g.title} expected [${(g.daysOfWeek ?? []).join(",")}], got [${(p.daysOfWeek ?? []).join(",")}]`,
      );
  }
  golds.forEach((g, gi) => {
    if (!gu.has(gi)) r.issues.push(`MISSED: ${fmtGold(g)}`);
  });
  preds.forEach((p, pi) => {
    if (!pu.has(pi)) r.issues.push(`EXTRA/WRONG EVENT: ${fmtPred(p)}`);
  });
  return r;
}

// ---------- load + score ----------
const f2 = (x) => x.toFixed(2);
const f1 = (c) => (c.pred + c.gold > 0 ? (2 * c.tp) / (c.pred + c.gold) : 0);
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) : "0.0");
const quant = (xs, q) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};
const secs = (ms) => (Number.isNaN(ms) ? "n/a" : (ms / 1000).toFixed(2));
const byId = new Map(TESTSET.map((t) => [t.id, t]));

const results = {}; // backend -> { meta, overall, byCat, stats, perInput, failures }
const active = [];
for (const b of BACKENDS) {
  const file = path.join(IN_DIR, FILES[b]);
  if (!fs.existsSync(file)) {
    console.warn(`! no file for "${b}" (${file}), skipping`);
    continue;
  }
  const { meta, records } = JSON.parse(fs.readFileSync(file, "utf8"));
  const R = {
    meta,
    overall: zero(),
    byCat: {},
    stats: { calls: 0, valid: 0, badJson: 0, errors: 0, ms: [] },
    perInput: {},
    failures: [],
  };
  CATEGORIES.forEach((c) => (R.byCat[c] = zero()));
  for (const rec of records) {
    const t = byId.get(rec.id);
    if (!t) continue;
    R.stats.calls++;
    let preds = [];
    let status = "ok";
    if (!rec.callOk) {
      R.stats.errors++;
      status = `API ERROR: ${String(rec.error).slice(0, 120)}`;
    } else {
      R.stats.ms.push(rec.latencyMs);
      if (!rec.jsonValid) {
        R.stats.badJson++;
        status = "BAD JSON (output could not be parsed)";
      } else if (!rec.schemaOk) {
        status = "NO events ARRAY in output";
      } else {
        R.stats.valid++;
        preds = rec.parsedOutput.events.map(normEvent);
      }
    }
    const sc = scoreRecord(t.gold, preds);
    add(R.overall, sc);
    add(R.byCat[t.category], sc);
    const pi = (R.perInput[t.id] ??= { perfect: 0, total: 0 });
    const perfect = status === "ok" && sc.issues.length === 0;
    pi.total++;
    if (perfect) pi.perfect++;
    if (!perfect)
      R.failures.push({
        id: t.id,
        run: rec.run,
        input: t.text,
        status,
        issues: status === "ok" ? sc.issues : [status, ...sc.issues],
      });
  }
  results[b] = R;
  active.push(b);
}
if (!active.length) {
  console.error(
    `No output files found in ${IN_DIR}. Run collect-outputs first.`,
  );
  process.exit(1);
}

// ---------- tables ----------
const goldTotal = TESTSET.reduce((n, t) => n + t.gold.length, 0);
let md = `# Trackify parser evaluation: scores\n\nInputs: ${TESTSET.length} (gold events: ${goldTotal}). Title match: token overlap >= ${TITLE_THRESHOLD}.\n\n## Settings to quote in the paper\n\n`;
for (const b of active) {
  const m = results[b].meta;
  md += `- **${b}**: ${m.model ?? m.engine}${m.temperature !== undefined ? `, temperature ${m.temperature}` : m.config?.temperature !== undefined ? `, temperature ${m.config.temperature}` : ""}, runs per input: ${m.runsPerInput}, clock: ${m.fixedClock}${m.dryRun ? " (DRY RUN, not real results)" : ""}\n`;
}
md += `\n## Table II. Field-level accuracy by backend\n\n| Backend | Title | Start/end | All-day | Recur. | Overall |\n|---|---|---|---|---|---|\n`;
for (const b of active) {
  const c = results[b].overall,
    g = c.gold;
  const v = [c.tp / g, c.startEnd / g, c.allDay / g, c.recur / g];
  md += `| ${b} | ${v.map(f2).join(" | ")} | ${f2(v.reduce((a, x) => a + x, 0) / 4)} |\n`;
}
md += `\n## Table III. Event-level F1 by input category\n\n| Category | ${active.join(" | ")} |\n|---|${active.map(() => "---").join("|")}|\n`;
for (const cat of CATEGORIES)
  md += `| ${cat} | ${active.map((b) => f2(f1(results[b].byCat[cat]))).join(" | ")} |\n`;
md += `\n## Table IV. Output validity and latency\n\n| Backend | Valid % | Bad JSON % | API error % | p50 (s) | p95 (s) |\n|---|---|---|---|---|---|\n`;
for (const b of active) {
  const s = results[b].stats;
  md += `| ${b} | ${pct(s.valid, s.calls)} | ${pct(s.badJson, s.calls)} | ${pct(s.errors, s.calls)} | ${secs(quant(s.ms, 0.5))} | ${secs(quant(s.ms, 0.95))} |\n`;
}
md += `\n## Extra: overall event-level precision / recall / F1\n\n| Backend | P | R | F1 |\n|---|---|---|---|\n`;
for (const b of active) {
  const c = results[b].overall;
  md += `| ${b} | ${f2(c.pred ? c.tp / c.pred : 0)} | ${f2(c.gold ? c.tp / c.gold : 0)} | ${f2(f1(c))} |\n`;
}
md += `\n## Extra: runs with a fully correct result, per input\n\n| Input | Category | ${active.join(" | ")} |\n|---|---|${active.map(() => "---").join("|")}|\n`;
for (const t of TESTSET)
  md += `| ${t.id} | ${t.category} | ${active
    .map((b) => {
      const p = results[b].perInput[t.id];
      return p ? `${p.perfect}/${p.total}` : "-";
    })
    .join(" | ")} |\n`;

// ---------- failures (for the Discussion section) ----------
let fl = `# Wrong outputs by backend\n\nOnly the first wrong run of each input is shown; the count says how many runs were wrong.\n`;
for (const b of active) {
  fl += `\n## ${b}\n`;
  const seen = new Map();
  for (const f of results[b].failures) {
    if (!seen.has(f.id)) seen.set(f.id, { first: f, count: 0 });
    seen.get(f.id).count++;
  }
  if (!seen.size) {
    fl += `\nNo wrong outputs.\n`;
    continue;
  }
  for (const { first, count } of seen.values()) {
    const total = results[b].perInput[first.id].total;
    fl +=
      `\n**${first.id}** (wrong in ${count} of ${total} runs): "${first.input}"\n` +
      first.issues.map((i) => `- ${i}`).join("\n") +
      "\n";
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "tables.md"), md);
fs.writeFileSync(path.join(OUT_DIR, "failures.md"), fl);
console.log(md + `\nSaved tables.md and failures.md to ${OUT_DIR}`);
