import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";
import Groq from "groq-sdk";
import { GoogleGenAI, Type } from "@google/genai";
import * as chrono from "chrono-node";
import nlp from "compromise";
import { TESTSET, FIXED_NOW_ISO } from "./testSets.js";

// ---------------- config ----------------
const RUNS = Number(process.env.RUNS ?? 3);
const DELAY_MS = Number(process.env.DELAY_MS ?? 1500);
const STEP = process.env.STEP === "1";
const DRY = process.env.DRY_RUN === "1";
const BACKENDS = (process.env.BACKENDS ?? "nlp,openai,qwen,gemini")
  .split(",")
  .map((s) => s.trim());
const MODELS = {
  openai: process.env.GROQ_OPENAI_MODEL ?? "openai/gpt-oss-20b",
  qwen: process.env.GROQ_QWEN_MODEL ?? "qwen/qwen3.8-27b",
  gemini: process.env.GEMINI_MODEL ?? "gemini-3.5-flash",
};
const GEMINI_TEMPERATURE = Number(process.env.GEMINI_TEMPERATURE ?? 0.2); // paper says 0.2; set to 1 to match your sample
const GROQ_TEMPERATURE = process.env.GROQ_TEMPERATURE
  ? Number(process.env.GROQ_TEMPERATURE)
  : undefined; // undefined = provider default

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(HERE, "results", DRY ? "dry-run" : "raw-outputs");
const FILES = {
  nlp: "nlp-libraries.json",
  openai: "openai-gpt-oss.json",
  qwen: "qwen.json",
  gemini: "gemini.json",
};

// ---------------- shared pieces ----------------
const CALENDAR_COLORS = [
  "#0842a0",
  "#c2577a",
  "#d17b93",
  "#e0917e",
  "#d9603f",
  "#d98a3f",
  "#d9a13f",
  "#d9c05a",
  "#c9cf6a",
  "#b9cf6a",
  "#8fc46a",
  "#6bbf7a",
  "#5fb894",
  "#4fae94",
  "#5b9bd5",
  "#6b8fd5",
  "#7b87d5",
  "#8f87d5",
  "#b09fe0",
  "#a880d0",
  "#a855c9",
  "#9d7a6a",
  "#8f8f8f",
  "#b3ab8f",
];

const FIXED_NOW = new Date(FIXED_NOW_ISO);
const IST_OFFSET_MIN = 330;
const toIST = (d) =>
  new Date(d.getTime() + IST_OFFSET_MIN * 60_000).toISOString().slice(0, 19) +
  "+05:30";
const weekday = FIXED_NOW.toLocaleDateString("en-IN", {
  weekday: "long",
  timeZone: "Asia/Kolkata",
});
const NOW_STR = `${toIST(FIXED_NOW)} (${weekday}, India Standard Time)`;

const promptSchema = {
  message: "Friendly summary message of scheduled items",
  events: [
    {
      title: "Event Title",
      description: "Details or notes",
      start:
        "ISO 8601 string with +05:30 offset (e.g. 2026-10-12T09:00:00+05:30)",
      end: "ISO 8601 string with +05:30 offset (e.g. 2026-10-12T10:00:00+05:30)",
      allDay: false,
      color: "Hex color chosen strictly from the allowed palette",
      link: "optional URL or null",
      daysOfWeek: "optional array of 0-6 (0 = Sunday) for recurring events",
      startRecur: "optional ISO date for recurrence start",
      endRecur: "optional ISO date for recurrence end",
      startTime: "optional HH:mm (IST) for recurring events",
      endTime: "optional HH:mm (IST) for recurring events",
    },
  ],
};

const GROQ_SYSTEM_PROMPT = `You are an AI calendar event parser. Extract events from user text into valid JSON matching this schema structure:
${JSON.stringify(promptSchema, null, 2)}

Allowed color palette: ${JSON.stringify(CALENDAR_COLORS)}
Current date/time: ${NOW_STR}. Resolve relative dates ("tomorrow", "next Friday") from it.
The user is in India. All times are in Indian Standard Time (IST, UTC+05:30) unless stated otherwise. Always output start/end with the +05:30 offset.
Output ONLY valid JSON.`;

const GEMINI_CONFIG = {
  temperature: GEMINI_TEMPERATURE,
  topP: 0.95,
  responseMimeType: "application/json",
  responseSchema: {
    type: Type.OBJECT,
    properties: {
      message: {
        type: Type.STRING,
        description: "A summary or introductory message about the schedule.",
      },
      events: {
        type: Type.ARRAY,
        description: "An array of FullCalendar.js event objects.",
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            start: {
              type: Type.STRING,
              description: "ISO 8601 start date/time in IST with +05:30 offset",
            },
            end: {
              type: Type.STRING,
              description: "ISO 8601 end date/time in IST with +05:30 offset",
            },
            allDay: { type: Type.BOOLEAN },
            link: { type: Type.STRING },
            color: {
              type: Type.STRING,
              enum: CALENDAR_COLORS,
              description: "Hex color from the palette based on event context",
            },
            daysOfWeek: {
              type: Type.ARRAY,
              items: { type: Type.INTEGER },
              description:
                "Days of week for recurring events (0 = Sunday, 1 = Monday, etc.)",
            },
            startRecur: { type: Type.STRING },
            endRecur: { type: Type.STRING },
            startTime: { type: Type.STRING },
            endTime: { type: Type.STRING },
          },
          // NOTE: your sample listed "id" as required but it is not a defined property; removed here.
          required: ["title", "start", "end", "allDay"],
        },
      },
    },
    required: ["message", "events"],
  },
};

// lazy clients so BACKENDS=nlp works without any API keys
let _groq, _ai;
const groq = () => (_groq ??= new Groq({ apiKey: process.env.GROQ_API_KEY }));
const gemini = () =>
  (_ai ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }));

// ---------------- backends ----------------
// A backend = { name, meta(), buildPrompt(text), exec(prompt) -> { rawOutput, extra } }
function groqBackend(key) {
  const model = MODELS[key];
  return {
    name: key,
    meta: () => ({
      model,
      provider: "Groq",
      response_format: "json_object",
      temperature: GROQ_TEMPERATURE ?? "provider default",
      systemPrompt: GROQ_SYSTEM_PROMPT,
    }),
    buildPrompt: (text) => ({ system: GROQ_SYSTEM_PROMPT, user: text }),
    exec: async (p) => {
      const r = await groq().chat.completions.create({
        model,
        response_format: { type: "json_object" },
        ...(GROQ_TEMPERATURE !== undefined
          ? { temperature: GROQ_TEMPERATURE }
          : {}),
        messages: [
          { role: "system", content: p.system },
          { role: "user", content: p.user },
        ],
      });
      return {
        rawOutput: r.choices[0]?.message?.content ?? "",
        extra: { finishReason: r.choices[0]?.finish_reason, usage: r.usage },
      };
    },
  };
}

const geminiBackend = {
  name: "gemini",
  meta: () => ({
    model: MODELS.gemini,
    provider: "Google",
    config: GEMINI_CONFIG,
  }),
  buildPrompt: (text) => ({
    contents: `Current date/time: ${NOW_STR}.\nThe user is in India. Interpret all times as IST (UTC+05:30) unless stated otherwise, and output start/end as ISO 8601 with the +05:30 offset.\n\n${text}`,
  }),
  exec: async (p) => {
    const r = await gemini().models.generateContent({
      model: MODELS.gemini,
      contents: p.contents,
      config: GEMINI_CONFIG,
    });
    return { rawOutput: r.text ?? "", extra: { usage: r.usageMetadata } };
  },
};

const nlpBackend = {
  name: "nlp",
  meta: () => ({
    engine: "compromise (clauses) + chrono-node (dates)",
    options: { forwardDate: true },
    referenceInstant: FIXED_NOW_ISO,
    timezoneOffsetMinutes: IST_OFFSET_MIN,
  }),
  buildPrompt: (text) => ({
    input: text,
    reference: { instant: FIXED_NOW_ISO, timezone: IST_OFFSET_MIN },
    options: { forwardDate: true },
  }),
  exec: async (p) => {
    const clauses = nlp(p.input).clauses().out("array");
    const reference = { instant: FIXED_NOW, timezone: IST_OFFSET_MIN };
    const events = [];
    const matches = [];
    clauses.forEach((clause) => {
      chrono
        .parse(clause, reference, { forwardDate: true })
        .forEach((parsed) => {
          const start = parsed.start.date();
          const end = parsed.end
            ? parsed.end.date()
            : new Date(start.getTime() + 3_600_000);
          let title = clause
            .replace(parsed.text, "")
            .trim()
            .replace(
              /^(and|oh|also|i need to|don't forget|probably|my)\s+/i,
              "",
            )
            .trim();
          if (!title) title = "Scheduled Task";
          matches.push({
            clause,
            matchedText: parsed.text,
            hourCertain: parsed.start.isCertain("hour"),
          });
          events.push({
            title: title.charAt(0).toUpperCase() + title.slice(1),
            description: `Extracted from text: "${clause.trim()}"`,
            start: toIST(start),
            end: toIST(end),
            allDay: !parsed.start.isCertain("hour"),
            daysOfWeek: null,
            startTime: parsed.start.isCertain("hour")
              ? toIST(start).slice(11, 16)
              : null,
            endTime:
              parsed.end && parsed.end.isCertain("hour")
                ? toIST(end).slice(11, 16)
                : null,
          });
        });
    });
    return {
      rawOutput: JSON.stringify({
        message: `Extracted ${events.length} event(s).`,
        events,
      }),
      extra: { clauses, matches },
    };
  },
};

const BACKEND_MAP = {
  nlp: nlpBackend,
  openai: groqBackend("openai"),
  qwen: groqBackend("qwen"),
  gemini: geminiBackend,
};

// ---------------- runner ----------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isRetryable = (m) =>
  /429|rate.?limit|quota|RESOURCE_EXHAUSTED|503|overloaded|timeout/i.test(m);

function strictParse(raw) {
  try {
    const parsed = JSON.parse(raw);
    return {
      parsedOutput: parsed,
      jsonValid: true,
      schemaOk: Array.isArray(parsed?.events),
      parseError: "",
    };
  } catch (e) {
    return {
      parsedOutput: null,
      jsonValid: false,
      schemaOk: false,
      parseError: String(e?.message ?? e),
    };
  }
}

async function collect(key, rl) {
  const backend = BACKEND_MAP[key];
  if (!backend)
    throw new Error(`Unknown backend "${key}" (use nlp, openai, qwen, gemini)`);
  const runs = key === "nlp" ? 1 : RUNS;
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const file = path.join(OUT_DIR, FILES[key]);
  const store = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : { meta: {}, records: [] };
  store.meta = {
    backend: key,
    fixedClock: FIXED_NOW_ISO,
    runsPerInput: runs,
    dryRun: DRY,
    ...backend.meta(),
  };
  const save = () => fs.writeFileSync(file, JSON.stringify(store, null, 2));
  const done = new Set(
    store.records.filter((r) => r.callOk).map((r) => `${r.id}#${r.run}`),
  );

  console.log(`\n=== ${key} -> ${path.relative(process.cwd(), file)} ===`);
  for (const t of TESTSET) {
    for (let run = 1; run <= runs; run++) {
      const k = `${t.id}#${run}`;
      if (done.has(k)) {
        console.log(`${key} ${k} skipped (already done)`);
        continue;
      }
      const prompt = backend.buildPrompt(t.text);
      const rec = {
        id: t.id,
        category: t.category,
        run,
        input: t.text,
        prompt,
        timestamp: new Date().toISOString(),
      };
      let attempts = 0;
      const t0 = performance.now();
      if (DRY) {
        rec.callOk = true;
        rec.rawOutput = "";
        Object.assign(rec, strictParse(""));
        rec.error = "dry run: no API call";
      } else {
        for (;;) {
          attempts++;
          try {
            const out = await backend.exec(prompt);
            rec.callOk = true;
            rec.rawOutput = out.rawOutput;
            rec.extra = out.extra;
            rec.error = "";
            Object.assign(rec, strictParse(out.rawOutput));
            break;
          } catch (e) {
            const msg = String(e?.message ?? e);
            if (attempts < 4 && isRetryable(msg)) {
              console.log(`  retry ${attempts} after: ${msg.slice(0, 80)}`);
              await sleep(5000 * attempts);
              continue;
            }
            rec.callOk = false;
            rec.error = msg;
            rec.rawOutput = "";
            rec.jsonValid = false;
            rec.schemaOk = false;
            rec.parsedOutput = null;
            break;
          }
        }
      }
      rec.attempts = attempts;
      rec.latencyMs = Math.round(performance.now() - t0);
      store.records = store.records
        .filter((r) => !(r.id === t.id && r.run === run))
        .concat(rec);
      save(); // written after every call so nothing is lost if you stop
      console.log(
        `${key} ${k} ${DRY ? "dry" : rec.callOk ? (rec.jsonValid ? "ok" : "BAD JSON") : "ERROR"} ${rec.latencyMs}ms ${rec.error ?? ""}`,
      );
      if (!DRY && key !== "nlp") await sleep(DELAY_MS);
    }
    if (STEP && rl)
      await rl.question(
        `  [${key}] ${t.id} done. Press Enter for the next input... `,
      );
  }
  const mine = store.records;
  console.log(
    DRY
      ? `${key}: ${mine.length} prompts saved (dry run)`
      : `${key}: ${mine.filter((r) => r.callOk).length}/${mine.length} calls ok, ${mine.filter((r) => r.callOk && !r.jsonValid).length} bad JSON`,
  );
}

async function main() {
  console.log(
    `Backends: ${BACKENDS.join(", ")} | inputs: ${TESTSET.length} | runs/LLM input: ${RUNS} | clock: ${FIXED_NOW_ISO}${DRY ? " | DRY RUN" : ""}`,
  );
  const rl = STEP
    ? readline.createInterface({ input: process.stdin, output: process.stdout })
    : undefined;
  for (const b of BACKENDS) await collect(b, rl);
  rl?.close();
  console.log(`\nDone. Files are in ${OUT_DIR}`);
}
main();
