// Puts a lyric sheet into lyrics.ts, from standard input: copy the sheet, then, from the repository root,
//   pbpaste | node apps/scc/components/2026-dec/christmas-tree/2/set-lyrics.mjs
// An empty input clears it. Run by whoever holds the right to show the words.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const file = path.join(import.meta.dirname, "lyrics.ts");
const sheet = readFileSync(0, "utf8").replace(/\r/g, "").trim();
const source = readFileSync(file, "utf8");
const escaped = sheet.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
const next = source.replace(/const RAW = `(?:[^`\\]|\\.)*`;/s, () => `const RAW = \`${escaped}\`;`);
if (next === source && sheet) throw new Error("lyrics.ts has no RAW to fill, or it already holds this sheet");
writeFileSync(file, next);
console.log(sheet ? `lyrics.ts now holds ${sheet.split("\n").length} lines` : "lyrics.ts cleared");
