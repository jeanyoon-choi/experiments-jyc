# Goldfishes: direction

Read this before any task that touches what the work means or how its system behaves (a new experiment, the logic, the signs, the audience's part). A fix inside one route does not need it. It holds where things stand; the artist's notes hold the thinking and keep changing.

## The map

[`/system`](./system.md) is the whole work on one sheet: the devices, what passes between them, what is built, what is still asked, and how the structure changed since June. Its model, `foundations/system/model/`, is the origin every agent and the artist share. Read it before a task that touches the system, and update it in the same change when a part's status changes.

## Read the notes first

The artist writes in Google Docs; the notes are transcribed into the portfolio repository, which any agent on this machine can read: (When the artist says "the Drive notes" or "최근 노트", this folder is meant. A Drive connector does not show them.)

- `/Users/jeongyoonchoi/Desktop/project/portfolio-v4/content/texts/entries/notes-YYYY-MM-DD-*.json`, field `original`. Read the latest dated ones first (`ls` the folder; do not rely on the list below staying current). In each, only the block under `핵심 정리` is the artist's own text; what follows `아래 내용: AI 번역, 부정확` is an AI's reading of handwriting and is unreliable. `[AI 추가 레퍼런스]` marks text an AI added.
- `…/content/texts/GLOSSARY.md` for the artist's terms.
- Entry points as of 2026-12-09: `notes-2026-12-05-interaction-system-soft-coding` (a talk, transcribed and summarised by an AI: tinkering, systems over objects, the mean an AI regresses to); then, as of 2026-12-04: `notes-2026-11-28-open-system` (the open system; p.7 and p.17: the 2D image texture test, built as [simulation/3](../components/screen/simulation/docs/3.md)), `-11-25-goldfishes-interaction`, `-11-23-how-to-create-a-bubble`, `-11-18-algorithm-pop-art` (the device diagram), `-11-15-heterogenous-simulation`, `-11-11-filter-bubble`, `-11-06-goldfishes`, `-10-20-goldfishes`.

Do not copy the notes here. If a note and this file disagree, the note is right and this file is stale: fix it.

## What the work is

Goldfish are people; bubbles are platforms and their algorithms; a bubble carries a sign (a keyword, an object). Each agent optimises only what is in front of it — the fish its next stimulus, the bubble its own audience — with no long-term aim (근시사회, local optimisation). Nobody controls the whole, the audience who make bubbles included; what the screen does is what emerges. The work is the 2020s web and attention economy, never earlier devices.

## The pages' objects: the long-term aim (artist, 2026-12-07; a note only, nothing to build from it yet)

"디지털 시대/액체시대/금붕어 시대의 유통되는 기호에 관심있어 (그래서 이게 유통의 단위, 달러 등 통화기호, 혹은 다른 치환될만한 기호)." What a page is shown as is, in the long run, a sign that circulates in this age: a unit of circulation — a currency sign such as the dollar — or another sign that can stand in for one. Said as AI 슬롭 was taken out of simulation/4.

## Objects are the vehicle, pictures are what circulates (artist, 2026-12-07)

"이건 정보나 새로운 소문이나 이런게 유통되는, 골드피시의 정보 유통의 vehicle 이 아니라 정보의 대상이다 - 앞으로 … 오브제 모양은 이 기호학에 있어서 기표 그 자체 (즉 이런 아이템들) 이 아니라 어떤 vehicle 즉 이 기표들이 어떻게 유통되는지 구조일 것이고, 이미지들 … 이 이제 명시적으로 나오는 이미지들 즉 무엇이 유통되는가 의 문제일것이다."

- An object's shape stands for how signs circulate (the vehicle: a platform's mark, a currency sign, an app icon), not for a thing that news is about.
- What circulates (the news, the tech, the obsession) is shown by the pictures laid on the raft (2D 이미지's sets).
- So 테크 하이프 (GPU, robots, the roadster, the rocket …) was taken out of simulation/4's objects: those are things spoken about. Earlier versions keep the code if it is needed again.

## Where it stands (2026-11-18)

(As of 2026-12-09 the main screen's logic has gone on from what this section describes: [screen/simulation](../components/screen/simulation/docs/README.md) lists every iteration, its verdict and which one is live.)

Every version's line of descent, what was rejected in it and the rules that came out: [the lineage](./lineage.md).

- **`bubble/` is the visual ground.** Materials, objects, the liquid morph, the goldfish and their deaths. Its logic is PageRank on purpose: a cheap engine that is already lively, there so the visuals could be worked on. Work in `bubble/` stays visual; do not "fix" its logic.
- **`simulation/` is the logic**, begun 2026-11-18: the agents' rules on their own first, then on bubble's body. [simulation/0](../components/screen/simulation/docs/0.md) has the engine, what was measured and the next steps.
- **`simulation/2` (2026-11-25, built and measured; not yet judged by the artist):** bubble/9 copied whole, its circulation kept, its dice taken out. What moves it then is bubble/6's own tiring started lower; a bubble that changes takes its neighbour's disposition and object; goldfish have a taste; new bubbles come only from a stroke. The disposition (note 1115) is one replaceable file of simple parameters. [What it is, what was measured, its shortfalls](../components/screen/simulation/docs/2.md).
- **Before any rule in `simulation/` is proposed or changed, read [the artist's conditions, what was found and what was tried](../components/screen/simulation/docs/conditions.md)**, and keep it true in the same change (artist, 2026-11-25): every condition, analysis and result is recorded there as it comes.
- **What `simulation/` is for (artist, 2026-11-24):** bubble/9's feeling — a trend spreading, the raft circulating and evolving — from an agent-based model in place of PageRank. M9 is a reference with problems of its own, not a thing to install under the body. [simulation/1](../components/screen/simulation/docs/1.md) did install it and was rejected; read its "What went wrong" and its table of what bubble/9's feeling is made of before proposing a model, and put the model to the artist in plain words before building it.
- **Later, in this order:** agents that differ (each fish and bubble with its own numerical disposition, changing as it interacts), then a slow semantic layer driven by AI agents. No runtime LLM calls yet: there is no budget for them and the system is not settled.

## What was tried: the model, M1–M9.1 (2026-11-14/16)

A weekend of modelling in a plain 2D canvas, with the artist judging each version. None was accepted; `bubble/9` still looked better. Sources: [all versions, runnable](../components/screen/simulation/docs/model/goldfishes-all-versions.html) and [the document](../components/screen/simulation/docs/model/goldfishes-model.pdf) (formulas, measurements, the artist's 25 corrections).

| Version | Rule in one line | Verdict |
|---|---|---|
| M1 | fish follow the screen-wide trend; bubbles copy a busier neighbour | the big sign keeps winning; lively |
| M2 | signs wear out as they are watched (one freshness for all) | random, too fast |
| M3 | keywords (slow) and their shapes (fast) wear out | the liveliest; but freshness is a global value and new signs come from nowhere |
| M4.1, M4.6 | everything local; then hysteresis, budding, grace periods | the same swap repeats; too many devices (13 parameters) |
| M5 | one quantity, no dice, win-stay lose-shift | locked into one lineage |
| M6, M7 | bubbles choose what the fish nearby would find fresh | dull; a bubble reading fish minds is not myopic |
| M8 | fish see only touching bubbles; bubbles copy the busiest neighbour | frozen, or in uproar with no input |
| M8.1, M8.2 | move only when clearly better; copy only when losing fish; burst over capacity | M8.2 the first to pass: still without input, a stroke answered |
| M9 | fish arrive with a stroke and leave when bored | uproar under many strokes, quiet minutes after. **The engine kept.** |
| M9.1 | M9 with centre and rim evened | first try dull; second undecided |

Found on the way (measured, in the document): the state the screen rests in is decided by how new keywords enter, so a path that makes them without input puts it in uproar for ever; bursting moves bubbles but hardly changes the flow; copying alone ends in one keyword (the voter model), so several never live side by side; the liveliness of M1 and M3 came from size differences, bursts and pushing, not from their rules.

## Principles (the artist's, from those corrections)

- Occam's razor: the simplest rule is the best one, and a rule must not grow complicated. One objective per agent. No device bolted on to get a wanted scene; a scene (a cluster, a takeover) must come out as a result.
- No patch rules (땜빵; artist, 2026-11-25). A rule that exists only to repair one case ("when there are few bubbles…", a cap, a special size for a newcomer) is a patch. Find the one general rule that also gives that case, and take out what it makes unnecessary; if there is none, say so instead of adding the patch. This holds for every agent simulation here.
- Myopic means it: an agent sees only what touches it. No sight at a distance, no global value, no reading another agent's mind.
- New things come only from the audience. With no input the screen rests; an input changes the flow.
- A complex system has no fixed cause and effect. Do not report "this input gives that result"; show how differently the same input is answered. 다이내믹-다이내믹 is the aim; one state going on for ever, uproar included, is static.
- Measure, then look: numbers and captures of the running screen must both hold before showing the artist. Do not swap the artist's words for a textbook definition, or read an example as a specification.
- Stay inside what the artist is thinking. No generic "AI" experiment, no idea padded in from outside the notes; if a rule seems needed, ask first.
