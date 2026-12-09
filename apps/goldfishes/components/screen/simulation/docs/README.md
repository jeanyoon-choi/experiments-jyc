# screen/simulation

The family in which the main screen's **logic** is worked out: what goldfish and bubbles each do, and what the audience's hand brings in. Routes `/screen/simulation/0` … `/4`; code in `components/screen/simulation/<n>/`, each a whole copy that imports nothing from another ([structure](../../../../../../docs/harness/experiments.md)).

**4 is the live one and not the last.** 0–3 are frozen: kept to compare against, not changed. The next is made by copying the live one ([below](#starting-the-next-iteration)).

## Where this sits in the work

Read the origin first; nothing here replaces it.

- [The system map](../../../../docs/system.md) (`node apps/goldfishes/foundations/system/model/print.ts`): this family is the node **G-B Dynamics**, the main screen. The mobiles, the legacy screens and the audience's device are other families.
- [Direction](../../../../docs/direction.md): what the work is (goldfish are people, bubbles are platforms and their algorithms, each optimising only what is in front of it; nobody controls the whole), and two statements this family builds on: [objects are the vehicle, pictures are what circulates](../../../../docs/direction.md#objects-are-the-vehicle-pictures-are-what-circulates-artist-2026-12-07), and [the pages' objects as signs that circulate](../../../../docs/direction.md#the-pages-objects-the-long-term-aim-artist-2026-12-07-a-note-only-nothing-to-build-from-it-yet).
- The artist's notes, latest first ([how to read them](../../../../docs/direction.md#read-the-notes-first)). As of 2026-12-09 the ones this family answers to: `notes-2026-11-28-open-system` (content is not chosen by the artist; juxtaposition over context, an algorithmic cut-up; the 2D image test that became simulation/3), `notes-2026-11-25-goldfishes-interaction`, `notes-2026-11-23-how-to-create-a-bubble`; `notes-2026-12-05-interaction-system-soft-coding` is a talk, transcribed by an AI (tinkering; the mean an AI regresses to, which the pictures are to escape). Read for their aim, not as a specification ([what went wrong when they were not](./4/log/incidents.md)).
- [The artist's conditions for this family](./conditions.md), and [the lineage](../../../../docs/lineage.md) of every screen version with the artist's verdict.

## The iterations

| | Date | From | What it tried | Verdict | Record |
| --- | --- | --- | --- | --- | --- |
| 0 | 2026-11-18 | the weekend's HTML models | the rules (two myopic agents, M9) as a module that runs with or without a screen; a finger's stroke as the audience's input | the rules stand as a reference; no picture of its own | [0](./0.md) |
| 1 | 2026-11-24 | bubble/9 (`c9126a38`) | those rules under bubble/9's body; then 에이전트 2 | **both rejected by the artist the day each was made**; the route opens on 에이전트 1 | [1](./1.md), [conditions](./conditions.md) |
| 2 | 2026-11-25 | bubble/9 (`c9126a38`) | bubble/9 without its dice: a bubble tires and bursts, takes its neighbour's disposition and object; goldfish have a taste; new bubbles only from a stroke | not judged by the artist | [2](./2.md) |
| 3 | 2026-12-04 | simulation/2 (`befa8394`) | a 2D picture over the bubbles (note 1128), eight versions in a day | the eighth stands; not judged as a whole | [3](./3.md) |
| **4** | 2026-12-05 → | simulation/3 (`89a168eb`) | what a page is shown as; the pictures in versions (v1 photographs, v2–v4 generated) | **live; not judged as a whole** | [4](./4.md), [its map](./4/map.md), [its log](./4/log/README.md) |

Beside them: [models](./models.md) (the agent models as a reference page, `reference/agent-models`) and [the agent model proposal](./agent-model-proposal.md) (2026-11-24: the design agreed with the artist line by line and built as simulation/1).

## What to read for a task

| Task | Read |
| --- | --- |
| Any change to the live route | [4](./4.md) (what it is now), [its map](./4/map.md) (before touching code), [what the lead got wrong](./4/log/incidents.md) |
| Its pictures | also [the picture sets](./4/log/pictures.md), `public/images/pictures/README.md`, [generating with Codex](../../../../../../docs/harness/image-generation-codex.md) |
| Its rules or dynamics | also [conditions](./conditions.md), [2](./2.md) (the model in one sentence, measured without a screen) |
| Its speed | also [performance](./4/log/performance.md), [GPU safety](../../../../../../docs/harness/webgpu-tsl-particles.md) |
| Why an earlier version is as it is | that version's record only |

A frozen version's record is read when its subject matters to the task, not otherwise.

## How a record is kept

The rules are the repository's ([root `AGENTS.md`](../../../../../../AGENTS.md), [documentation](../../../../../../docs/harness/documentation.md)); what this family adds:

- **`<n>.md` says what the route is now**: its opening values against the code, what is open, the kept options. It is corrected when the code changes.
- **`<n>/log/` is what happened**, by subject, each entry dated with the artist's words and captures. It is added to, never rewritten; an entry later overtaken stays, and the current file says what holds.
- **`<n>/map.md` is the code**: folders, the frame's order, where each value travels and its limit, how to check a change. It changes in the same change as the code it describes.
- A mistake of the lead's goes in `<n>/log/incidents.md` with its cause and its guard.
- 0–3 are older and each is one file holding both the state and the log. They are left as they are.

`node scripts/check-doc-paths.mjs` (from `apps/goldfishes`) lists file paths named in these records that are no longer in the code.

## Starting the next iteration

1. Copy the live folder whole to `<n+1>/` (commit the live one first; name the commit in the new record). Add the route and its navigation entry ([structure](../../../../../../docs/harness/experiments.md)).
2. Copy `<n>/map.md` to `<n+1>/map.md` and change what the new iteration changes. Do not link back to the old map for what is the same: the old one freezes with its folder.
3. Write `<n+1>.md` from the same headings as [4](./4.md): what it is, what it opens on (against the code), what differs from `<n>`, what is open. Start `<n+1>/log/` with the brief: the artist's words, in order.
4. In `<n>.md` set the status to frozen and say what went on to `<n+1>`. Move its row here; update the system map's line and [the lineage](../../../../docs/lineage.md).
5. Carry forward what still binds: the kept options, and [what the lead got wrong](./4/log/incidents.md) (link it; do not copy it).
