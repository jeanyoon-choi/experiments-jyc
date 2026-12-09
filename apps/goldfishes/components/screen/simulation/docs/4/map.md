# simulation/4 · the code's map

- Code: `components/screen/simulation/4/` (about 300 files; paths below are from that folder).
- Read this before changing the code. What the route does and opens on: [simulation/4](../4.md). What was tried: [the log](./log/README.md).
- Written from the code on 2026-12-09. When a change moves a path, a limit or a route a value takes, change this file in the same change. `node scripts/check-doc-paths.mjs` (from `apps/goldfishes`) lists paths named here that no longer exist.
- A later iteration (simulation/5 …) copies this file with the folder and edits what it changed: [the family's README](../README.md#starting-the-next-iteration).

## What runs, in one paragraph

A web of pages is ranked each step (`web/`, behind the seam `model/`); the ranks, eased, become the bubbles' sizes and the raft lays them out as touching discs (`raft/`). Rank travels the links as small bubbles (`simulation/emitter.ts`). Each bubble has a disposition and a face (`rules/`); a goldfish chooses, watches and tires (`fish/`), and its watching feeds the page's quality back into the web (`simulation/attention.ts`). The frame is drawn twice over: the bubbles that are plain spheres by `render/`, the ones shown as objects by `objects/` on the same canvas in the same material; under 2D 이미지 each bubble also holds a picture (`loop/media.ts`). `loop/frame-loop.ts` is the order all of it runs in and nothing else.

## The folders

Each knows only those above it in this table (`loop/`, `state/`, `panels/` know all).

| Folder | What it does | Start reading at |
| --- | --- | --- |
| `web/` | The living web and PageRank: pages, links, groups, quality, fatigue, the seeded random stream. Pure, no imports from outside. | `model.ts` (a barrel), `step.ts`, `types.ts` (limits) |
| `model/` | The seam the rest reads "the model" through (`World`), with PageRank behind it. Another model is another `World`. | `world.ts` |
| `raft/` | Layout of the discs, radii from shown weights, picking, views, what a hand does (a stroke's bubble). `Raft` holds the `World`. | `raft.ts`, `layout.ts` |
| `simulation/` | What is shown of the model each frame: the displayed weights easing, the frame's bubbles (portions then pages), what watching does. | `emitter.ts`, `attention.ts` |
| `rules/` | What a bubble carries besides its size: a disposition and a face; the amounts the 시스템 panel sets. | `bubbles.ts`, `versions.ts` |
| `fish/` | The school: choice, attention, memory, separation, lifecycle; its worker; the three.js scene on the second canvas. | `school.ts`, `school-thread.ts`, `goldfish-scene.ts` |
| `spread/` | 전파: strains of colour and object passing through contacts or links. | `contagion.ts` |
| `link/` | 연결: this route as the main screen of socket `feed/1`. | `feed.ts` |
| `objects/` | A page shown as an object: `kinds/` (groups, the layer registry, the sets), `shapes/` and `catalogue/` (what each kind is made from), `fields/` (each kind baked to a height field in workers, kept on the GPU in tiers), `morph/` (the liquid morph), `pass/` (the draw: instances, shader, neighbours). | `object-pass.ts`, `kinds/groups.ts`, `fields/fields.ts`, `pass/shader.ts` |
| `render/` | WebGL2: `foam.ts` composes the frame from `passes/` over `resources/`; `programs/` and `glsl/` are the shaders' text; `materials/` one file a material; `textures/`, `live/`, `assets.ts` what is fetched; `units.ts` the one table of texture units and encodings; `gl.ts` compiling. | `foam.ts`, `units.ts`, `materials/index.ts` |
| `sound/` | A sound when a goldfish touches a bubble: the engine, the gestures, the rendered voices. | `sound.ts` |
| `loop/` | The frame: order (`frame-loop.ts`), drawing (`draw.ts`), pictures (`media.ts`), pacing, strokes, turns, the school and 전파 in the loop, `?measure`, `?replay`. | `frame-loop.ts` |
| `state/`, `presets/`, `looks/` | Every setting as one reducer and its opening values; the presets as data; the 연출. Types only cross from here into the loop. | `state/opening.ts`, `state/schema.ts`, `presets/families.ts` |
| `study/` | The system without a screen, for figures: one run, the ladder of settings, the kinds' outlines measured. | `run.ts`, `ladder.ts` |
| `ui/`, `panels/` | The controls' primitives; the six panels, each with its tables in a `*-rules.ts` beside it, wired in one place. | `panels/panel-wiring.tsx`, `panels/controls.tsx` |
| `index.tsx`, `screen.module.css` | The two canvases and what is wired to them. | |

## The frame, in order (`loop/frame-loop.ts` `tick`)

1. Pace: at most 60 Hz; the canvas's pixel ratio (`loop/pacing.ts`: 1.5 device px a CSS px at most, stepped down on a slow machine after the first 30 s).
2. `world.step` (the web), `bubbles.keep` (dispositions and faces follow the pages).
3. `stepDisplay` (shown weights ease), `raft.arrange` (layout).
4. `emitter.emit`: the frame's bubbles into `renderer.bubbles` — portions first, then one a page (x y radius seed).
5. 전파's step if on; `bubbles.resolve`: which kind each bubble is shown as.
6. The school: step (in its worker), watching drained, turns adopted, feed, sound, feedback into quality, the fish drawn on their own canvas.
7. Under 2D 이미지: `mediaFlow.step` → `renderer.mediaData` (which picture each bubble holds, where it lies).
8. `drawing.draw`: the foam (spheres), the object pass, `present` (shown, and kept at half size for the next frame).

## Where a value travels, and its limit

Each row is a route a value takes across modules. A change at one end is a change at every stop. The limits are the ones the code holds; the last column is what keeps them.

| What | Route | Limit | Kept by |
| --- | --- | --- | --- |
| A picture | file `public/images/pictures/<v>/<set>/NN.webp` → listed in `render/materials/media/pictures.ts` (its position there is its layer) → uploaded as that layer of one texture array (`render/materials/media-tiles.ts`, 256² tiles) → dealt to a bubble by `loop/media.ts` → written to the data layers as a byte and two more bits (`highOf`) → read by `mediaState` in `render/materials/media.ts` | 1,024 pictures (10 bits). 472 now. | `loop/media.test.ts` |
| Which sets are on | `mediaVersion` (0 all, n a version) and `mediaSets` (one bit a set) → a look's uniforms and the loop's `setsOf` | 31 sets (bits of an int; sent as a float, exact to 2²⁴: 24 sets). 19 now. | nothing — count before adding a set |
| A bubble's data texel | the bubble's seed → `dataKeyOf` → one texel of 256² in each of the 5 data layers after the pictures | two bubbles in 800 share a texel about five times; they then show the same picture | by design (`media/layout.ts`) |
| The data layers | layer 1: picture, leaving, how far in, from where; 2 and 3: where the group's picture lies (3's third byte: the layers' high bits); 4 and 5: the zone's | the first three are sent every frame, the last two only under 구역 (`loop/frame-loop.ts`) | — |
| A bubble | `renderer.bubbles`: 4 floats (x y radius seed), portions first | 16,384 (`render/units.ts` `MAX_BUBBLES`); pages 1,000 (`web/types.ts` `MAX_PAGES`); the object pass and the pictures follow 4,096 (`MAX_TRACKED`, `MOST`) | thrown or clamped where read |
| A kind's field | `objects/kinds/groups.ts` (a kind) → `kinds/layers.ts` (its layer; the bubble is 0) → baked in a worker (`fields/bake-queue.ts`) → tiers 64² (every kind), 128², 256², 512² (pools) → an address `tier × 4096 + slot` → `fieldAt` in `objects/pass/glsl/field-reads.ts` | 2,048 layers an array; 150 MB of fields (`fields/tier-sizes.ts`); a kind not yet baked is drawn as the bubble | `objects/fields/tiers.test.ts`, `fields.test.ts` |
| An object's instance | `objects/pass/instances.ts`: its bubble, 16 neighbours, morph, turn, tint (`INSTANCE_FLOATS`) → `pass/glsl/vertex.ts` locations 2–10 | what the vertex shader declares (`pass/glsl/vertex.ts`) | typecheck only |
| Texture units | `render/units.ts` `UNIT` (0–7, 19, 20); the fields' seven arrays 8–14 (`objects/fields/field-textures.ts`); the winners 22 (`objects/pass/draws.ts`) | a fragment shader has 16 samplers; the object program uses them all | compile error |
| A height, a body | depth `0.5 − height / 8192`; the body's id in the frame's alpha (`render/units.ts`) | 120 ids; heights to 8,192 CSS px | — |
| A look | `state` → `lookOf` → every number a uniform of its own name (`render/look.ts`), sent when the look object changes | a value must be a number or a colour | typecheck |
| A material | `render/materials/<name>.ts` exports one `MaterialEntry` (id, GLSL, defaults, sliders, 연출) → listed in `materials/index.ts` → one program a material (`materials/specialise.ts`), compiled when first drawn | the id is the `material` uniform; ids are not reused | the shader fails to compile |
| Random numbers | one seeded stream a web (`web/random.ts`); the layout's own (`raft.random`) | the order of draws is the run: a draw removed moves every run after it | `study/run.ts` figures; pinned digests in the tests |

## What changes the picture or the run when "tidied"

Measured, not supposed. Each of these was done once.

- **A seeded draw taken out.** A draw multiplied by zero is still a draw; removing it changed every run after it (2026-12-07, [the log](./log/cleanup.md)). Check the runner's figures to the digit before and after.
- **Shader text that is never reached.** Leaving out unreachable GLSL moves a few pixels by a rounding step: the whole shader against the one-material shader differed in 2,107 of 3,040,695 pixels, by 1/255 in all but 13 (2026-12-09, [the log](./log/performance.md)); bubble/9 measured the same of an unreachable arm ([bubble/9, Structure](../../../bubble/docs/9.md#structure-2026-11-18)). "The same pixels" is to be measured with `?replay`, not argued.
- **A value's width.** A layer was one byte while the pictures passed 256 (2026-12-07 to 12-09, [the log](./log/pictures.md)). Adding to a list means reading its route in the table above to the end.
- **Look-alike code.** The neighbour sweeps, the xorshifts and the filmic inverses that look alike differ in keys, tie order and clamps (bubble/9, the same section).
- **Section ids and Korean titles in the panels.** Fold state is kept in localStorage under them.

## Checking a change

| To know | Use | Notes |
| --- | --- | --- |
| Types | `pnpm typecheck` in `apps/goldfishes` | |
| Pure logic | `node --test "components/screen/simulation/4/**/*.test.ts"` in `apps/goldfishes` | 101 tests on 2026-12-09 |
| The dynamics are the same | `node components/screen/simulation/4/study/ladder.ts` (see `study/run.ts`) | compare its lines before and after, to the digit |
| The pixels are the same | `?replay`: `window.bubbleReplay.step(n)` steps frames of 1/60 s; capture with `canvas.toDataURL()` in the same task as the step | the same window size for both captures; the bakes must be idle (`bubbleReplay.idle()`); nothing awaited between steps that are compared |
| What a frame costs | `?measure`: `window.bubbleLaps`, the canvas's `data-frame-cost` | read against a neighbouring reading on the same machine only |
| Which picture is on the screen | 놓는 방식 → 전체에 한 장 with one set on, against that set's files | "pictures are drawn" is not this check |

The servers are already running and hot-reload every save (root `AGENTS.md`): a change over several files is written in one step, typechecked first in a copy.

## Names left from before

`bubble/9` in error strings and a few comments, and CSS ids, are bubble/9's: this folder descends from it through simulation/1–3 ([the lineage](../../../../../docs/lineage.md)). History taken out of the comments on 2026-12-07 is kept, with the file it was in, under [`code-history/`](./code-history/).
