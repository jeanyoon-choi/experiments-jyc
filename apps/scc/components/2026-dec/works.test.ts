import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { shortlistLinks, shortlistWorks } from "./works.ts";

const root = import.meta.dirname;
const appRoot = path.resolve(root, "../../app");
const routeRoot = path.join(appRoot, "(2026-dec)");
const componentsRoot = path.resolve(root, "..");

function folders(directory: string) {
  return readdirSync(directory).filter((name) => statSync(path.join(directory, name)).isDirectory());
}

test("slugs are unique and every work has its folder", () => {
  assert.equal(new Set(shortlistWorks.map((work) => work.slug)).size, shortlistWorks.length);
  assert.deepEqual(folders(root).sort(), shortlistWorks.map((work) => work.slug).sort());
});

test("every slug is a route of this shortlist and of nothing else in SCC", () => {
  // Route groups, `(name)`, do not appear in the address; their children do.
  const others = folders(appRoot).flatMap((name) =>
    name === "(2026-dec)" ? [] : name.startsWith("(") ? folders(path.join(appRoot, name)) : [name],
  );
  assert.deepEqual(folders(routeRoot).sort(), [...shortlistWorks.map((work) => work.slug), "2026-dec"].sort());
  for (const work of shortlistWorks) {
    assert.ok(!others.includes(work.slug), work.slug);
    assert.ok(existsSync(path.resolve(appRoot, "../public/images/2026-dec", `${work.slug}.webp`)), `${work.slug}.webp`);
    const page = readFileSync(path.join(routeRoot, work.slug, "[[...version]]", "page.tsx"), "utf8");
    assert.ok(page.includes(`getShortlistWork("${work.slug}")`) && page.includes(`@/components/2026-dec/${work.slug}"`), work.slug);
  }
});

test("each work registers exactly its numbered folders", () => {
  for (const work of shortlistWorks) {
    const numbered = folders(path.join(root, work.slug)).filter((name) => /^\d+$/.test(name)).sort();
    const source = readFileSync(path.join(root, work.slug, "index.ts"), "utf8");
    const registered = [...source.matchAll(/(\d+):\s*\w+/g)].map((match) => match[1]).sort();
    assert.deepEqual(registered, numbered, work.slug);
    for (const number of numbered) assert.ok(existsSync(path.join(root, work.slug, number, "index.tsx")), `${work.slug}/${number}`);
  }
});

test("every work names the archive variant it was copied from", () => {
  for (const work of shortlistWorks) assert.ok(existsSync(path.join(componentsRoot, work.from, "index.tsx")), work.from);
});

test("every outside link has its own slug and its guide screenshot", () => {
  for (const link of shortlistLinks) {
    assert.ok(!shortlistWorks.some((work) => work.slug === link.slug), link.slug);
    assert.ok(existsSync(path.resolve(appRoot, "../public/images/2026-dec", `${link.slug}.webp`)), `${link.slug}.webp`);
  }
});
