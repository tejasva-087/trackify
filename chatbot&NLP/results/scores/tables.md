# Trackify parser evaluation: scores

Inputs: 24 (gold events: 30). Title match: token overlap >= 0.5.

## Settings to quote in the paper

- **nlp**: compromise (clauses) + chrono-node (dates), runs per input: 1, clock: 2026-10-12T08:00:00+05:30
- **openai**: openai/gpt-oss-20b, temperature provider default, runs per input: 3, clock: 2026-10-12T08:00:00+05:30
- **qwen**: qwen/qwen3.8-27b, temperature provider default, runs per input: 3, clock: 2026-10-12T08:00:00+05:30
- **gemini**: gemini-3.5-flash, temperature 0.2, runs per input: 3, clock: 2026-10-12T08:00:00+05:30

## Table II. Field-level accuracy by backend

| Backend | Title | Start/end | All-day | Recur. | Overall |
|---|---|---|---|---|---|
| nlp | 0.63 | 0.57 | 0.60 | 0.63 | 0.61 |
| openai | 0.80 | 0.79 | 0.79 | 0.80 | 0.79 |
| qwen | 0.97 | 0.97 | 0.97 | 0.97 | 0.97 |
| gemini | 0.91 | 0.83 | 0.91 | 0.91 | 0.89 |

## Table III. Event-level F1 by input category

| Category | nlp | openai | qwen | gemini |
|---|---|---|---|---|
| Explicit | 1.00 | 1.00 | 1.00 | 1.00 |
| Relative | 0.91 | 0.93 | 1.00 | 1.00 |
| Vague | 1.00 | 0.42 | 0.92 | 0.65 |
| Multi-event | 0.40 | 0.70 | 0.94 | 1.00 |
| Recurring | 0.00 | 1.00 | 1.00 | 0.17 |

## Table IV. Output validity and latency

| Backend | Valid % | Bad JSON % | API error % | p50 (s) | p95 (s) |
|---|---|---|---|---|---|
| nlp | 100.0 | 0.0 | 0.0 | 0.00 | 0.01 |
| openai | 100.0 | 0.0 | 0.0 | 4.51 | 9.38 |
| qwen | 100.0 | 0.0 | 0.0 | 9.95 | 23.04 |
| gemini | 98.6 | 1.4 | 0.0 | 6.81 | 28.38 |

## Extra: overall event-level precision / recall / F1

| Backend | P | R | F1 |
|---|---|---|---|
| nlp | 0.49 | 0.63 | 0.55 |
| openai | 0.80 | 0.80 | 0.80 |
| qwen | 0.97 | 0.97 | 0.97 |
| gemini | 0.53 | 0.91 | 0.67 |

## Extra: runs with a fully correct result, per input

| Input | Category | nlp | openai | qwen | gemini |
|---|---|---|---|---|---|
| E1 | Explicit | 1/1 | 3/3 | 3/3 | 3/3 |
| E2 | Explicit | 1/1 | 3/3 | 3/3 | 3/3 |
| E3 | Explicit | 1/1 | 3/3 | 3/3 | 3/3 |
| E4 | Explicit | 1/1 | 3/3 | 3/3 | 3/3 |
| E5 | Explicit | 1/1 | 2/3 | 3/3 | 3/3 |
| R1 | Relative | 1/1 | 3/3 | 3/3 | 3/3 |
| R2 | Relative | 0/1 | 3/3 | 3/3 | 3/3 |
| R3 | Relative | 1/1 | 2/3 | 3/3 | 3/3 |
| R4 | Relative | 1/1 | 3/3 | 3/3 | 3/3 |
| R5 | Relative | 1/1 | 3/3 | 3/3 | 3/3 |
| V1 | Vague | 1/1 | 1/3 | 3/3 | 3/3 |
| V2 | Vague | 1/1 | 3/3 | 3/3 | 0/3 |
| V3 | Vague | 1/1 | 0/3 | 3/3 | 3/3 |
| V4 | Vague | 1/1 | 1/3 | 2/3 | 3/3 |
| M1 | Multi-event | 0/1 | 3/3 | 3/3 | 3/3 |
| M2 | Multi-event | 0/1 | 3/3 | 3/3 | 3/3 |
| M3 | Multi-event | 0/1 | 1/3 | 2/3 | 3/3 |
| M4 | Multi-event | 0/1 | 0/3 | 3/3 | 3/3 |
| M5 | Multi-event | 1/1 | 3/3 | 3/3 | 3/3 |
| C1 | Recurring | 0/1 | 3/3 | 3/3 | 0/3 |
| C2 | Recurring | 0/1 | 2/3 | 3/3 | 0/3 |
| C3 | Recurring | 0/1 | 3/3 | 3/3 | 0/3 |
| C4 | Recurring | 0/1 | 3/3 | 3/3 | 0/3 |
| C5 | Recurring | 0/1 | 3/3 | 3/3 | 0/3 |
