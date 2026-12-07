// The system without a screen (simulation/docs/2.md): the loop as loop/frame-loop.ts orders it — the web, the
// display, the raft, the emitter, the school, its watching — measured second by second.
//
//   node components/screen/simulation/4/study/ladder.ts               180 s, no input (SEED=2 for another run)
//   node components/screen/simulation/4/study/ladder.ts long 600      that long without input, a line a minute
//   node components/screen/simulation/4/study/ladder.ts stroke        one stroke at AT (60 s), in ten-second steps after
//   node components/screen/simulation/4/study/ladder.ts answer        one stroke at AT, in one line
//
//
// The run itself, and what it leaves out: run.ts.

import { run, type Second } from "./run.ts";

export { run } from "./run.ts";

export function mean(records: readonly Second[], from: number, to: number) {
  const part = records.slice(from, to);
  const out = {} as Second;
  for (const key of Object.keys(part[0] ?? {}) as (keyof Second)[]) out[key] = Math.round((part.reduce((sum, one) => sum + one[key], 0) / Math.max(1, part.length)) * 1_000) / 1_000;
  return out;
}

const KEYS = ["widest", "topTenth", "big", "huge", "specks", "tenReplaced", "swell", "portions", "kinds", "kindsSeen", "kindChanges", "topKind", "leaderChanged", "held"] as const;
function line(label: string, one: Second, keys: readonly (keyof Second)[] = KEYS) {
  return `${label.padEnd(12)} ${keys.map((key) => `${key} ${one[key]}`).join("  ")}`;
}

if (process.argv[1]?.endsWith("study/ladder.ts")) {
  const mode = process.argv[2];
  const seed = Number(process.env.SEED ?? 1);
  const at = Number(process.env.AT ?? 60);
  if (mode === "long") {
    const seconds = Number(process.argv[3] ?? 600);
    const records = run(seconds, [], seed);
    for (let from = 0; from < seconds; from += 60) console.log(line(`  ${from}-${from + 60}s`, mean(records, from, from + 60)));
  } else if (mode === "answer") {
    // How far the stroke's object went (its largest share of the area, and when), what it holds 30 and 60 s on, and
    // the goldfish crushed in the 6 s after it against the 6 s before.
    const records = run(at + 62, [at], seed);
    let peak = 0;
    let when = 0;
    let fish = 0;
    for (let second = at; second < at + 60; second += 1) {
      const one = records[second]!;
      fish = Math.max(fish, one.strokeFish);
      if (one.strokeArea <= peak) continue;
      peak = one.strokeArea;
      when = second - at;
    }
    const crushed = (from: number, to: number) => records[to]!.crushed - records[from]!.crushed;
    console.log(`at ${at}  peak ${(peak * 100).toFixed(1)}% after ${when}s  +30s ${(records[at + 30]!.strokeArea * 100).toFixed(1)}%  +60s ${(records[at + 60]!.strokeArea * 100).toFixed(1)}%  fish at most ${(fish * 100).toFixed(0)}%  crushed 6s before ${crushed(at - 7, at - 1)} after ${crushed(at - 1, at + 5)}`);
  } else if (mode === "stroke") {
    // What the stroke's disposition holds of the fish and of the area.
    const records = run(150, [at], seed);
    for (let from = 50; from < 150; from += 10) console.log(line(`  ${from}-${from + 10}s`, mean(records, from, from + 10), ["bubbles", "strokeFish", "strokeArea", "kinds", "kindsSeen", "topKind", "tenReplaced", "widest", "dead"]));
  } else {
    const records = run(180, [], seed);
    console.log(line("  40-110s", mean(records, 40, 110)));
    console.log(line("  110-180s", mean(records, 110, 180)));
    const end = records[records.length - 1]!;
    const start = records[59]!;
    console.log(`  deaths a minute, 60-180s: spent ${(end.spent - start.spent) / 2}  crushed ${(end.crushed - start.crushed) / 2}  shut ${(end.shut - start.shut) / 2}`);
  }
}
