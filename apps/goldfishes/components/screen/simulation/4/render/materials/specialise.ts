// One program a material: a shader that holds only the material it draws. The shaders are written once with every
// material in them (index.ts MATERIAL_GLSL, chosen by the `material` uniform); a browser that compiles through
// Direct3D takes long over all of it at once, so what is compiled is the same source with shadeMaterial calling
// the one material and every function it no longer reaches taken out. The pixels are the ones the whole shader
// writes for that material: the functions left are untouched.

import { DISPATCH, MATERIALS } from "./index";

type Part = { text: string; name: string | null };

/** The source cut at its top level: each function's definition a part with its name, everything between them parts without. */
function partsOf(source: string): Part[] {
  const parts: Part[] = [];
  let from = 0;
  let depth = 0;
  let open = -1;
  for (let at = 0; at < source.length; at += 1) {
    const two = source.startsWith("//", at) ? "\n" : source.startsWith("/*", at) ? "*/" : "";
    if (two) {
      const end = source.indexOf(two, at + 2);
      at = end < 0 ? source.length : end + two.length - 1;
      continue;
    }
    const char = source[at];
    if (char === "{") {
      if (depth === 0) open = at;
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth > 0) continue;
      // A function: what stands before its body ends in `)` (a struct's does not).
      const head = source.slice(from, open);
      if (!/\)\s*$/.test(head)) continue;
      const lines = head.split("\n");
      let skip = 0;
      while (skip < lines.length - 1 && /^\s*(\/\/.*|#.*)?$/.test(lines[skip]!)) skip += 1;
      const start = from + lines.slice(0, skip).join("\n").length + (skip > 0 ? 1 : 0);
      const name = /([A-Za-z_]\w*)\s*\(/.exec(source.slice(start, open))?.[1] ?? null;
      if (start > from) parts.push({ text: source.slice(from, start), name: null });
      parts.push({ text: source.slice(start, at + 1), name });
      from = at + 1;
    } else if (char === ";" && depth === 0) {
      parts.push({ text: source.slice(from, at + 1), name: null });
      from = at + 1;
    }
  }
  if (from < source.length) parts.push({ text: source.slice(from), name: null });
  return parts;
}

/** The two ways through a shader's main(), as the text each is written in: under the coat (`material` 0) and under any material. */
export type Branches = { coat: string; coatless: string; material: string };

/**
 * `fragment` (one that includes SHADING) for the material `id` alone (0, or an id no material has: the coat). Of
 * main()'s `branches` the one that `material` never takes in this program is left out: the coat's text gives way
 * to `coatless` (what main() needs in its place to close), a material's to nothing.
 */
export function specialise(fragment: string, id: number, branches: Branches) {
  const entry = MATERIALS.find((material) => material.id === Math.round(id));
  if (!fragment.includes(DISPATCH) || !fragment.includes(branches.coat) || !fragment.includes(branches.material)) throw new Error("specialise: the shader is not laid out as said");
  fragment = entry ? fragment.replace(branches.coat, branches.coatless) : fragment.replace(branches.material, "");
  const one = `\nvec3 shadeMaterial(Surface s) {\n  return ${entry ? `${entry.call}(s)` : "s.albedo"};\n}\n`;
  const parts = partsOf(fragment.replace(DISPATCH, one));
  const bodies = new Map<string, string[]>();
  for (const part of parts) if (part.name) bodies.set(part.name, [...(bodies.get(part.name) ?? []), part.text]);
  const reached = new Set<string>();
  const queue = ["main"];
  while (queue.length > 0) {
    const name = queue.pop()!;
    if (reached.has(name)) continue;
    reached.add(name);
    for (const body of bodies.get(name) ?? []) for (const word of body.match(/[A-Za-z_]\w*/g) ?? []) if (bodies.has(word) && !reached.has(word)) queue.push(word);
  }
  return parts
    .filter((part) => !part.name || reached.has(part.name))
    .map((part) => part.text)
    .join("");
}
