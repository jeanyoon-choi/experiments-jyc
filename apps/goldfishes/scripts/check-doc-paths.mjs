// Lists file paths named in an experiment's current records that are no longer in its code.
//
//   node scripts/check-doc-paths.mjs                      screen/simulation, every iteration that has a map
//   node scripts/check-doc-paths.mjs screen/simulation 4  one iteration
//
// Read: `<family>/docs/<n>.md` and `<family>/docs/<n>/map.md` — what the route is now and how its code is laid out.
// The logs under `<n>/log/` are history and name files that were removed on purpose; they are not read.
// A path is taken as written from the iteration's folder; a shorter one (`pass/shader.ts`) is accepted where exactly
// such a tail exists. Paths that begin outside the folder (`public/`, `docs/`, `apps/`, `components/`, `scripts/`,
// `foundations/`) are looked for from the app's root.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const app = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const family = process.argv[2] ?? "screen/simulation";
const root = join(app, "components", family);
const docs = join(root, "docs");
const OUTSIDE = ["public/", "docs/", "apps/", "components/", "scripts/", "foundations/"];

function filesUnder(folder) {
  const found = [];
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) found.push(...filesUnder(path));
    else found.push(path);
  }
  return found;
}

const iterations = process.argv[3] ? [process.argv[3]] : readdirSync(docs).filter((name) => existsSync(join(docs, name, "map.md")));
let missing = 0;
for (const iteration of iterations) {
  const code = join(root, iteration);
  const tails = filesUnder(code).map((path) => path.slice(code.length + 1));
  for (const record of [join(docs, `${iteration}.md`), join(docs, iteration, "map.md")]) {
    if (!existsSync(record)) continue;
    const named = new Set(readFileSync(record, "utf8").match(/`(?:[\w.<>-]+\/)+[\w.-]+\.(?:tsx?|css|json|mjs|md)`/g) ?? []);
    for (const quoted of named) {
      const path = quoted.slice(1, -1);
      if (path.includes("<")) continue;
      const there = OUTSIDE.some((start) => path.startsWith(start))
        ? existsSync(join(app, path.replace(/^apps\/goldfishes\//, ""))) || existsSync(join(app, "..", "..", path))
        : existsSync(join(code, path)) || tails.some((tail) => tail.endsWith(`/${path}`));
      if (there) continue;
      missing += 1;
      console.log(`${record.slice(app.length + 1)}: ${path}`);
    }
  }
}
console.log(missing === 0 ? `No missing paths (${iterations.join(", ")}).` : `${missing} missing.`);
process.exitCode = missing === 0 ? 0 : 1;
