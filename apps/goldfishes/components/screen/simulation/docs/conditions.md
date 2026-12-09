# simulation: the artist's conditions, what was found, what was tried

**Read this before proposing or changing any rule in `simulation/`.** It is the one place where the artist's conditions, the analyses and every attempt's result are kept together (artist, 2026-11-25: "지금까지 모든 분석 결과와 실험 결과와 나의 조건들을 항상 .md에 잘 기록"). **Keep it true in the same change**: a new condition from the artist, a measurement, a verdict, a failed attempt each get a line here the moment they exist. The detail stays in each version's own note ([0](./0.md), [1](./1.md)); this file is the index and the standing list.

Scope (2026-12-09): §1 binds every iteration, the live one and the ones to come; §2–§7 are how simulation/1 and 2 came about. Notes written after the list below (1125, 1128, 1205) are read with it, latest first. The family's index: [README](./README.md).

Why it exists: on 2026-11-25 the lead rebuilt, one after another, failures the artist had already corrected on 2026-11-14/16 (sight at a distance, a stroke taking the whole screen, size following the head count at once), because the lead worked from summaries and did not re-read the sources. The sources, to re-read whole when a plan is made:

- The model document, 21 pages: `docs/model/goldfishes-model.pdf` (no PDF reader is installed: `swift` with PDFKit's `PDFDocument(url:).string` reads it). Part 1: why the weekend failed and what the aim is. Part 2: M1–M9.1, formulas and verdicts. Part 3: the notes' first conditions and **the artist's 25 corrections**.
- The notes (`/Users/jeongyoonchoi/Desktop/project/portfolio-v4/content/texts/entries/notes-*.json`), **every one from 1013 to the latest, whole, not only `핵심 정리`** (artist, 2026-11-25): 1013, 1015 (two), 1016 (two), 1017, 1020, 1023, 1030, 1104, 1106, 1107, 1111, 1115, 1118, 1123, and `GLOSSARY.md`. `핵심 정리` is the artist.s own text (1020, 1023, 1030, 1106, 1111, 1115 carry the most); the rest is transcribed handwriting, unreliable word by word but the only record of 1017, 1118 and 1123. What they say the work is: §7.
- `bubble/docs/1–9.md` (the body and what the artist said of it), [direction](../../../../docs/direction.md), the system map.

## 1. The artist's conditions

### What the work is (notes)

- Goldfish are people: myopic, chasing the latest trend, hype, FOMO, dopamine. Bubbles are platforms and their algorithms; a bubble carries a sign. Both optimise only what is in front of them, with no long aim; from their feedback comes what nobody controls (1106, 1115).
- "움직이는 버블들은 일종의 도파민이다." bubble/9's experiments were PageRank; the work's own logic is agent-based modelling, "한 키워드에서 다음 키워드로". "핵심 법칙: Occam's Razor, Simple Rule" (1111).
- A bubble is an empty place; the sign on it keeps changing place. What it is does not matter; that it changes does (1017, 1020).
- Goldfish have a lifespan: past a certain dopamine they die and a new shoal comes from every side, like mayflies (Hirst's *A Thousand Years*) (1020).
- New things come only from the audience, who sit where a platform's owner sits and do not control the whole (system map v2.1).
- Later: goldfish and bubbles that differ (a disposition each), then a slow semantic layer (1115). Not now.
- Transcribed handwriting, unconfirmed: about 500 bubbles should be makeable (1118); a low line that erupts at a threshold, a phase transition (1123); a finger's curve laid as bubbles with goldfish round them, "finger skating" (1123); the extremes — every bubble bursting, or bubbles filling the screen until the fish suffocate (1115); the states to be told apart: steady / 뒤죽박죽 / 대세가 바뀌는 중 / 지각 변동 (1115).

### The 25 corrections (model document, part 3; the artist's, 2026-11-14/16)

1. Occam's razor. Do not fix the answer and fit to it; the wanted scene is used only to judge.
2. A simple rule; make, look, fix, repeat. Think what a formula will produce before coding it.
3. One optimisation function for each agent. No temperament system bolted on. The more stimuli, the shorter the attention. One stroke is one keyword.
4. **A sharp change must be seen within 10–30 s. A keyword the audience draws works at once and spreads.** A large bubble must not split by itself to hand a trend on.
5. No devices piled on.
6. **A new keyword does not take the board from the start. It grows gradually; some live, some die.**
7. **Nothing divides by itself without input. The more bubbles, the faster trends change.**
8. Do not reread the artist's words to suit; do not read an example as a specification.
9. **No rule that was not asked for (sight at a distance, creators, chasing, a pulling force). "바로 앞만 본다는 것은 정말로 바로 앞만 본다는 뜻이다."**
10. A cluster of bubbles, or any scene, comes only as a result.
11. Every correction and each version's point is added to the document each time.
12. No next version without a principle.
13. A bubble that reads the goldfish's minds is not myopic. A bubble sees its own count of fish and its neighbours; its next sign comes from a neighbour.
14. Korean in plain words, with a subject, with an example. For every agent.
15. **M6–M8 are dull because the liveliness of M1 and M3 is missing: bubbles changing position and place** (measured: it came from differences of size, bursting and pushing, not from their rules). Judge from captures of the real screen.
16. Uproar is fun, but only after input and a varied course. Uproar that goes on is static. There must be different states (uproar, stable, dominance) told apart by numbers. Not formulas by feel.
17. **With no input that makes a bubble the screen stays as it is; when a new bubble comes the flow changes with it.** Nothing tries a new keyword or changes state by itself.
18. A complex system has no fixed cause and effect: the same stroke may start a chain or nothing, by the number of agents, the ecology, the flow of the moment.
19. (M8's third) It does not come back from uproar to stable. New keywords too often fail to spread and die. What the artist sees on the screen must be pointed to by a number.
20. **(M8.1) A new trend spreads too fast and bubbles grow too fast; not dynamic, no uproar, dull; after many strokes it does not come back. Measure in 3–5 s units. Bubble size is absolute, not a share of a fixed whole. The number of goldfish is not fixed: few at first, more as keywords come in.**
21. A slow change of leader is a transition, not uproar: judge by direction, not amount.
22. Bursting is forced. (M8.3, without it, was then judged a failure; M9 was built on M8.2, which bursts.)
23. M8.3 is a failure; M9 on M8.2.
24. **A bubble's area, not its width, is in proportion to its fish.** The centre turning fast and small while the rim is large and steady is not wanted.
25. M9.1's first was too unlike M9: no uproar, no sharp movement, dull.

Found that weekend and still standing: where the screen rests is decided by how new keywords enter; bursting moves bubbles but hardly changes the flow; copying alone ends in one keyword (the voter model); size that follows the fish at once makes a trend look too fast (M8.2 slowed the heat's cooling from 1 to 0.3 a second for it); with a fixed number of fish many strokes never settle (sand that cannot leave the pile) — hence M9's fish that come and go.

### The body, from bubble/1–9 (the artist's verdicts)

- Rich and poor: solved in the rule, never by a cap on size or a patch that shrinks bubbles. Too equal is "pure noise 처럼 정보량 없는"; "조금 더 빈부격차가 커야함". Accepted (bubble/6): the largest 17–22 times the median's width, a few large, a few dozen middle, many small, and it keeps changing. A model that barely moved: "거의 실패".
- Every bubble is still a bubble shown as an object; "지속해서 바뀌고, 그 어디에도 멈춰있지 않은". A page turns to its next object once the goldfish have watched it (no clock): the watched flow, the unwatched are read.
- Portions (흐름 버블) show the flow and morph from the source's shape to the target's.
- 전파: "finger skating 마냥 … 쭉 누르면서 … 여러 오브제 쫘르르", a newcomer every 30 px; its colour "차근차근히 전파". Newcomers at random, with no hand, were called wrong.
- The goldfish as bubble/9's, never rebuilt. A fish touching a page is attention landing on content.
- Reference feel: bubble/9's opening (preset A1): 800 pages, 380 fish, 속도 3, 새 페이지 0.85, 터지는 크기 80, 품질에 주는 영향 20 / 상한 9.1, 모핑 8 s.

### For `simulation/1` (the artist, 2026-11-24/25, in order)

1. The aim: bubble/9's feeling — a trend spreading, circulating, evolving — and its picture, from an agent-based model in place of PageRank, "dummy algorithm". M9 is a reference with its own problems, never a thing to install. Everything of bubble/9 that is not the logic stays as it is (materials, objects, morph, the fish's body and lifecycle, sound, panels, presets A1–B4); the flow bubbles are the visual core.
2. Nothing invented that is not on the screen or in the notes ("몸 없는 금붕어 … 왜 자꾸 없는 assumption을 만들어내?"). The model in plain words before it is built.
3. New bubbles only when the audience draws. A goldfish looks at bubbles near it. A bubble that changes takes the object of the neighbour that sent it the portion.
4. The stroke must be laid where it is drawn, be seen, and act ("인터랙션 자체가 전혀 안됨" when it came in at nothing).
5. The system's options in a panel of their own; versions one can go between, in modular code that does not grow complicated.
6. It must be playable on a Windows computer. Opening count: 200, then 1 (2026-11-25).
7. **A newcomer must not come in large; the whole school must not gather on one bubble.** With few bubbles the goldfish swim free in the tank and only some near a bubble are held; the number held shows it; with more bubbles more fish are held. A scaffold, not a patch.
8. **A bubble's size is in proportion to its goldfish.** Small at first; as bubbles multiply the cluster grows and so does the gap between rich and poor.
9. Common to every agent simulation: Occam's razor, the simplest rule, no rule grown complicated, no patch rules (땜빵) ([direction](../../../../docs/direction.md#principles-the-artists-from-those-corrections)).
10. **A goldfish swimming free is not worn down** (its strength is spent on watching). No mass death. The whole of death and life reviewed.
11. **Free swimming is slow; once a bubble has given it dopamine, the pace it has now** — so the two are told apart.
12. **A bubble growing by itself and goldfish going to it by themselves with no input is a contradiction.** One stroke must not take the whole screen, least of all at once ("아직 시작도 안했는데"). But bubbles too small for anything to be seen are not an answer either ("쪼끄맣고 재미도 없는"). Sizes must not jump ("크기도 glitchy").
13. Checking: long enough on the running screen, never by the number of passing tests; beside bubble/9.
14. Whether the screen rests with no input (bubble/9 never does): **superseded later the same day — only "no new bubble"; the circulation never stops (§7, decided)**. Earlier that day: yes, it rests (2026-11-25, on the plan of 에이전트 3: "ㅇㅋ 이대로"). bubble/9's full picture is then the state while the audience keeps drawing.
15. **The core must be judged by a measure, and there was none** (2026-11-25, on 에이전트 3's first run): "전혀 골드피시의 핵심, bubble/9 비주얼의 핵심인 유행의 전파, 정신없는 오브제들 기호들의 파티, 대난리, 이런 느낌이 전혀 없는데, 너 이거에 대한 평가기준이 전혀 없음." A stroke's bubbles shrinking and dying is not the picture ("얘네들이 자연스럽게 작아지고 죽잖아").
16. **The going back and forth must stop** (same day): "왜 자꾸 왔다갔다하면서 문제가 해결 안되는건데? 너가 처음에 나보고 simulation 수식 이해 없어도 된다고 했지?" The lead's advice on 2026-11-24 that the formulas need not be understood was wrong.

## 2. What was found (analyses)

- **What bubble/9's feeling is made of** (code read, 2026-11-24): one conserved weight moved as portions; appeal that grows with rank (the rich get richer); quality drifting at random (the leaders keep changing with no input); tiring above 80 shares (nothing keeps the screen); new pages 0.85 a second; watching raises appeal and turns the object; links that reach anywhere. Table in [1](./1.md#what-bubble9s-feeling-is-made-of-the-starting-point-for-a-next-attempt).
- **One change at a time** (headless, 800 bubbles, [1](./1.md#the-agent-model-one-change-at-a-time)): of the eight places made local only two change the picture. Spreading nothing over all (row 4) dries 143–749 of 800 bubbles to specks; quality that does not wander (row 5) halves how fast the ten largest change (1.7 → 0.7 a second). Giving row 4's share to the touching bubbles brings the specks back to 10.
- **bubble/9 never rests because of exactly those two** (the dice and the spread), and neither is anybody's act. Under condition 17/14 the screen rests without input.
- **Cost** (M4, `?measure`): the rules cost almost nothing (web 0.6 ms, emit 0.9 ms); the frame is the renderer's, by the pixel (GPU 11 ms with 33 bubbles, 27–31 ms with a full raft; a quarter of the pixels halves it). A shoal of 380 free fish drawn together cost the school's worker 10.8 ms (bubble/9: 7.5 ms). Nothing was measured on the Windows computer.
- **Deaths**: bubble/9 kills about 290 goldfish a minute in the reference window (spent 107, crushed 162, shut in 98 in 60 s).
- **Size from the head count** (에이전트 2): with size following the fish in 1.5 s and fish seeing a new bubble from afar, one stroke drew 208 of 380 fish and the raft went to 55% of the screen in 10 s; with one fish's worth a bubble and 30 s to follow, a stroke stayed at 5% and nothing was seen to happen. The same failure as M8.1's (correction 20), then its opposite (correction 4).

## 3. What was tried

| | What | Verdict |
| --- | --- | --- |
| M1–M9.1 (11-14/16) | Rules alone, in a 2D canvas | None accepted. M3 the liveliest (but a global freshness); M8.2 the first to pass the measures; M9 the engine kept. [direction](../../../../docs/direction.md#what-was-tried-the-model-m1m91-2026-11-1416) |
| simulation/0 (11-18) | M9 as a module | The port agrees with the document. Dull beside bubble/9. [0](./0.md) |
| simulation/1, first (11-24) | M9 under bubble/9's body | **Rejected**: static giants, the screen filled, nothing to stop one bubble dominating, only the rim grew, strokes invisible. A port, not a model for the body. [1](./1.md#what-went-wrong) |
| 에이전트 1 (11-24/25) | bubble/9 with eight decisions made local; then the 15% to the touching bubbles and appeal crossing with the object | "아직도 너무 어색". Closest to bubble/9's picture; the fallback the route can open on. Not judged at 200 bubbles. |
| 에이전트 2 (11-25) | Size from the goldfish held; a fish held only by what is worth it, seen from afar | **Discarded**: "전혀 bubble/9과 같은 비주얼 아웃풋도 없고". [1](./1.md) |
| Adaptive resolution (11-25) | The canvas drops a step when frames are slow | Built; not known to help the Windows computer. |
| 에이전트 3 (11-25) | Agreed plan, below. Built the same day (`rules/attach.ts` `touch`, `OBJECT_PACE`, tiring by object) | **Failed its second check, and the artist saw it fail.** No input, 91 s: 0–0.7 of 380 fish held, the bubble unchanged, no deaths (as planned). One stroke (17 bubbles of 5 fish's worths): 35 fish crushed as the bubbles appeared full size in one frame; 15 held at once, 0 after 12 s; the raft 16% of the screen → 0.4% in 30 s. Causes found: a fish tired of an object in 0.6 s (now 0.15 of that pace) and remembered it for 180 s (now bubble/9's 12 s), so the fish nearby each watched once and none came back. The grow-in of a stroke's bubbles is not built. **Not re-run after those two changes.** The route still opens on it. |
| **simulation/2** (11-25) | bubble/9 copied whole; its circulation kept; the dice and the self-made bubbles taken out; a bubble that changes takes the disposition and object of the bubble that sends it the most; goldfish with a taste, tiring of a disposition; strokes. [2](./2.md) | **Built and measured; not yet judged by the artist.** Without the dice bubble/9 stills (ten largest replaced 1.71 → 0.13 a second, flow bubbles 544 → 87); the goldfish and dispositions do not make up for it; **bubble/6's own tiring started lower (50 shares, 30 s) does** (1.44 a second, 471 flow bubbles, largest 18 × the median, 60 fps). Ten minutes without input: neither still nor runaway, but the kinds on screen thin from 228 to 110. One stroke at eight moments: 17–47% of the area at most, 0.2–25% a minute on. The dispositions' values change little that is measured. A stroke can crush 30–60 goldfish. |

## 4. 에이전트 3: the plan agreed on 2026-11-25

One currency, attention.

- **Goldfish** (one aim: to watch what bores it less). With no bubble in touch it drifts slowly and is not worn. It is held only by a bubble it *touches*; it sees none from afar. Held, it is bubble/9's goldfish (the pace, the watching, the wear, death and the new shoal), and can go only to bubbles at hand. It tires of the *objects* it has watched; when nothing at hand is better than swimming on, it lets go (as M9's fish had "off the screen" among its choices).
- **Bubble** (one aim: to hold more fish). Its area is the attention it has been given and not yet lost: it gains from each fish watching it and loses 15% a beat (bubble/9's number), so it follows over about 7 s; absolute, not a share. Portions between touching bubbles, a watched bubble taking its neighbour's object, tiring when too large: bubble/9's.
- **Audience**. A stroke is one new object, laid where it is drawn, at a starting size that is one setting (as every M model had).

Expected, to be checked, not promised: no input — still; one stroke — the fish there are held at once, the bubbles grow and flow within 10–30 s, then the fish tire of the one object and it thins, some bubbles living and some not; many strokes of many objects — long holds, large objects, deaths; drawing kept up — bubble/9's picture; input stopped — back to quiet.

Risks named beforehand: the first attempt also had size from the fish and froze with only the rim alive (now: portions carry size inward, fish die and are replaced, tiring stays — whether that is enough is the largest unknown); whether the fish alone open the gap to 17–22 times; four settings remain (a fish's worth, the letting-go threshold, how long an object is remembered, a stroke's size).

How it is checked (the model document's order): five minutes without input; the same stroke in different situations, the spread of the answers in 3–5 s numbers and captures; many strokes then none; drawing kept up, beside bubble/9 in the same window. Shown to the artist only when numbers and captures both hold; a step that fails is reported, not tuned past.

## 5. Why the work kept going back and forth, and what changes (2026-11-25)

What happened on 11-24/25, six times over: a rule put in plain words, the lead's arithmetic of what it would do, a build in the full body, a minute's look, a surprise, a value pushed the other way. Too fast, then dead; the whole screen, then specks.

Why:
1. **No measure of the thing aimed at.** The tracker counts sizes, deaths and frames. Nothing says whether a trend is spreading, whether the screen is a crowded party of signs, whether there is uproar; and the agent versions were never put through the same numbers as bubble/9 in the same run. So "done" was whatever did not look broken for a minute.
2. **The behaviour wanted lives in a narrow band** (the notes' own point: a threshold, a phase transition). Each value is not "more or less" of an effect; across the band the screen flips from frozen to runaway. Stepping by guess crosses it every time.
3. **Two directions at once.** Down from bubble/9 one change at a time (the ladder, the only time a result was explained) and up from an empty tank (에이전트 2, 3). The lead switched between them as the opening count changed.
4. **The formulas were never written down or shared.** The lead told the artist they need not be understood, then planned in words whose consequences nobody could check (correction 2: think what a formula will produce before coding it).
5. The model document's part 1 §2 names the same failure for the weekend of 11-14: "결과를 재지 않고 눈으로만 봤다 … 규칙을 넣었다 뺐다만 반복".

What changes (proposed to the artist; see [1](./1.md) for whether it was taken up):
- **A scorecard first**, each line a number measured on bubble/9 itself: the party (how much of the screen, how many objects above a size, how many kinds, the largest against the median), the restlessness (objects changing a second, the ten largest replaced, neighbours changing, portions under way), the spreading (a new object's share of bubbles and of area over the 30 s after it comes; how often the leading object changes), the uproar (the document's 4 s judgement by direction). And the conditions as pass or fail (still without input; one stroke under a share of the screen in its first 10 s; no size jumping; back from uproar).
- **One harness** that runs any version without a screen through fixed scenes (no input, one stroke, ten strokes, drawing kept up) and prints the scorecard, so a value is swept in minutes and the band is found before the body is touched.
- **One direction**: from the picture down. bubble/9's numbers, then one change at a time, each kept only if the scorecard holds.
- **The model as a few equations with what they predict**, in this folder, in plain words beside them.
- The screen is shown only when the scorecard passes, beside bubble/9.
- It may be that the conditions and bubble/9's numbers cannot all hold together. Then what is reported is which condition costs which number, for the artist to choose.

## 6. The scorecard (first draft, 2026-11-25) — REJECTED by the artist the same day

**The artist, on being shown this table: "다 필요없음. 다 쓰잘데기 없어."** Do not carry it on, extend it, or judge by it. It stays as the record of what was measured. What the artist wants in its place was not said.

**A filter, not the judge.** The artist: "내가 아는 바로는 그 어떤 표도 이걸 정확히 캡쳐하지 못함." The table only throws out what is plainly wrong; what passes it is still shown beside bubble/9 and judged by the artist's eye. Proof that it misses things is in its own last rows: by the model document's measure of uproar bubble/9 is "still" 98% of the time, because its restlessness is of sizes and places, not of objects taking over.

`node components/screen/simulation/1/study/ladder.ts score <step> <seconds>` (the real loop without a screen: 1440 × 810, 800 bubbles, 380 fish, preset A1's values, means over 40–180 s, no input; step 0 is bubble/9, step 8 is 에이전트 1 as the ladder has it — a fish's reach 0.3, no appeal crossing).

| | What it is meant to catch | bubble/9 | 에이전트 1 |
| --- | --- | --- | --- |
| Bubbles 40 px and more in radius / 80 px and more | The party: large objects among the small | 27 / 16 | 25 / 9 |
| Largest width over the median's | The gap between rich and poor (accepted in bubble/6 at 17–22) | 23.4 | 16.9 |
| The top tenth's share of the area | | 86% | 70% |
| Kinds on the screen / kinds with over 1% of the area | The party: how many different signs are seen | 237 / 20 | 205 and falling / 11 |
| Of the ten largest, replaced a second | Restlessness: the big ones give way | 1.73 | 0.39 |
| Bubbles whose object changed, a second | Restlessness: signs changing place | 6.1 | 11.6 |
| Mean change of a radius a second, over the radius | Restlessness: swelling and shrinking | 1.5% | 5.4% |
| Portions drawn | The flow seen | 529 | 2,029 |
| The leading object's share of the area / the leader changes, a second | Spreading: one object taking ground, and being overtaken | 10% / 0.61 | 22% / 0.11 |
| Time judged still / turning (one way) / uproar / wobble | The document's 4 s judgement by direction | 98 / 2 / 0 / 0 % | 11 / 66 / 0 / 23 % |
| Goldfish with a bubble, of the living | | 261 | 311 |
| Bubbles dried to a speck | | 0.5 | 29 |

What it says of 에이전트 1 against bubble/9: an object does spread through it (two thirds of the time is a change going one way) and takes twice the ground, but the large bubbles hardly give way (0.39 against 1.73 a second), there are half as many very large ones and half as many signs in view, and the signs are thinning out. That is the "어색" in numbers, as far as numbers go.

Not yet in it: the scenes with strokes (one stroke, ten, drawing kept up) and the pass-or-fail conditions; the same numbers from the browser.

## 7. From the origin: what is wrong with the agent attempts, read against all the notes (2026-11-25)

The artist: none of the simulations has a quarter of bubble/9's "sophisticated & smooth" feeling; every agent-based attempt failed; analyse exactly what is wrong and reconsider the next step from the origin, philosophically and as a system, **after reading the notes properly** ("정확히 골드피시가 뭔지 내 노트를 제대로 읽고 파악해야 함"). Until now the lead had read only each note's `핵심 정리`, and not 1013, 1015, 1016, 1030, 1104 or 1107 at all. Read whole this time: every note from 1013 to 1123, the glossary, the model document, bubble and simulation notes, the system map. **Nothing below is built or measured unless it says so; it is the lead's reading, for the artist to correct.**

### What the notes say the work is (the artist's own text unless marked)

- **The subject is the circulation, not the things circulated.** "무엇이 유통되는지는 중요하지 않다… 어떻게 유통되는지, 그 유통 구조 자체가 중요함"; "끊임없이 움직이는, 관념/상표/물건들"; "계속 돌아가는 플랫폼" (1030, 1023). "지속해서 바뀌고, 그 어디에도 멈춰있지 않은"; "World Wide Web 고유의 멈추지 않는 자리바꿈"; "키워드들이 끊임없이 자기-진화 및 전파 된다" (1020).
- **Not everything at once: one thing dominates at a time.** "마구잡이 '동시다발'이 아닌, 유형적, 각 시간마다 dominate 하는 '차지하는 거대 서사'가 있는" (1030). 탕후루 → 마라탕 → 버터떡; "15초도 너무 길다".
- **Two myopic agents in a loop that feeds itself**: goldfish ⇄ bubble, each optimising what is in front of it; the loop accelerates ("멈출 수가 없다", to the burst; 1030 transcribed, 1106).
- **The audience makes only the bubble (an empty place) and its disposition.** What it becomes is the network's doing: "<어떤 키워드로 전이하여라> 라는 지시는 내리지 않는다… 자율적인 Web Network의 일" (1020 transcribed).
- **PageRank is not the logic: "한 키워드에서 다음 키워드로"; Occam** (1111).
- **The simulation as it stood on 11-15 was already judged by the artist**: "지금 Simulation은 그냥 순수 Parametric … Homogenous함. 우리가 해야 하는 것: Heterogenous, 각 Goldfish/Bubble에 일종의 기질 … 기질 간의 Feedback Loop Continuous: Numerical/Vector value로 Short term Alignment & Positioning → 인터랙션 하면서 Preference updates → vector → Repositioning → repeats" (1115). Transcribed there: no keyword's or bubble's attractivity is considered, all are the same, and "이걸로 진짜 창발적인 Output을 만들어내는 활동이 안된다".
- The goldfish's death by dopamine and the new shoal (1020); the extremes (1115, transcribed).

### The diagnosis

1. **bubble/9 has the circulation and no trend; every agent model has a trend and no circulation.** The work, by the notes, is a trend moving over a circulation that never stops. bubble/9: one conserved weight always in flow (so: smooth, never still, the flow bubbles), but an object changes to the next in a list, 237 kinds at once, nothing dominates, the audience changes nothing — "동시다발", which is why its logic is a dummy. M1–M9.1 and 에이전트 2, 3: a keyword spreads from neighbour to neighbour, but nothing circulates under it. This is the model document's own third failure ("버블이 움직이는 생동감과 상태가 바뀌는 흐름을 한 문제로 보고 고쳤다"), repeated by the lead on 11-24/25.
2. **Why bubble/9 is smooth, and the agent models cannot be as built.** bubble/9's size is a continuous quantity that only moves (Σ = 1) and is always relaxing toward a target that itself drifts slowly; three clocks apart (quality slow, weight middle, portions and morph seen). In M8.2–M9 and 에이전트 2, 3 a bubble's size is a **count of 380 goldfish** over 60–800 bubbles: 0.5 to 6 fish a bubble, whole numbers. That gives jumps ("크기도 glitchy"), no bubble more than about twice another's width (simulation/0), or specks. bubble/9's range (largest 23 times the median's width, about 500 times its area) cannot be carried by 380 counted fish at any setting. This is arithmetic, not tuning.
3. **"No input, so the screen rests" was applied to the circulation itself.** A system that loses and is fed only by strokes has two ends: every answer dies away ("자연스럽게 작아지고 죽잖아"), or, with the feedback above one, it runs away ("한 획이 화면 전체"). Between them is a knife-edge; finding it by hand was the going back and forth. The research the model document leans on (Gleeson, the forest fire) gets its range of sizes only **with a steady slow drive**; the lead took the conclusion without the condition. Measured here: the only two changes that altered bubble/9's picture were removing the share spread over all (749 of 800 dried) and removing quality's wandering (leaders' turnover halved) — its two drives.
4. **Identical agents.** Every bubble the same, every fish the same but for familiarity. The known ends of that class: one keyword (the voter model; coexistence 0–2% in the document), frozen, or runaway. bubble/9 is rich partly because each page has its own, changing appeal — by dice. **The notes' own replacement for that dice is 1115's disposition (기질), changing through interaction.** The lead filed it as "later, after simulation/1" (direction, system map) and spent the whole of `simulation/` trying to get from identical agents what the artist's note of 11-15 says they cannot give.
5. Built from one bubble upward, where nothing of bubble/9's picture exists to compare with.

So what is wrong is not "agent-based" as such but this class of it: a few hundred identical agents, size as a head count, fed only by strokes.

### What the next step should be (proposed; nothing built)

- **Keep from bubble/9 not PageRank but the one property that made it smooth: attention is a continuous quantity that circulates and is never created or lost by itself.** A bubble's area is the attention it holds; it changes only by flow (the flow bubbles). The 380 goldfish are the ones we see of it, not the unit it is counted in.
- **What moves it is the agents' dispositions** (1115): each bubble and goldfish a vector; how well they match decides, on the spot, where a fish goes and where attention flows; each interaction shifts both. This takes the place of bubble/9's dice and list, and of M9's "copy the busier neighbour". "한 키워드에서 다음 키워드로" is a bubble's disposition sliding toward what holds fish beside it.
- **New bubbles only from the audience**, with a disposition; never what they become.
- **Before any code: the model on one page**, as equations with plain words and what each is expected to produce, for the artist to correct (1111 transcribed: "제대로 공식으로 먼저 이해해야"; correction 2).
- Then from bubble/9's full raft downward, never from one bubble up; beside bubble/9; judged by the artist's eye.

### The artist's to decide (the lead's reading in brackets)

1. Does "no input, the screen stays as it is" (correction 17, condition 14) mean the circulation stops too, or only that no new bubble and no new keyword appears? [The notes read as the second: the 자리바꿈 never stops; only the audience brings anything new. Under the first, bubble/9's feeling is not reachable: it is made of never stopping.]
2. Is 1115's disposition brought forward to be the centre of the model now, not a later layer? [Yes.]
3. Whether a position on the screen means anything (1115: TBD) stays open; the proposal does not need it answered.

### Decided by the artist (2026-11-25, on §7)

- **"No input, the screen stays" means no new bubble appears; the circulation goes on** ("입력 없으면 가만히가 당연히 새 버블이 안 생긴다는 의미지, 유통은 지속적으로 되어야 함"). This replaces the reading in condition 14 and in §2 ("the screen rests without input").
- **The disposition (1115) is brought to the centre of the model now** ("기질을 한번 지금 모델의 중심으로 당겨봐").
- **A new home, `simulation/2`** (the artist's proposal; the lead agrees: simulation/1 carries eight switches and three discarded versions, and stays as their record). Copied from bubble/9.
- The model on one page, for the artist to correct before anything is built: [2](./2.md).

### Decided and found while building simulation/2 (2026-11-25)

- The artist, on the model page: **the disposition is the bubble's, not the sign's** — the object groups will all change, so nothing is taken from them; **simple parameters for now, to see the feeling, replaceable later**, nothing semantic ("overengineering하거나 semantic하게 만드는 데 highly skeptical"); a stroke's bubble at **a mean share**. And: plan it properly, then build it without mistakes.
- **What bubble/9's dice were doing, measured in bubble/9 itself with nothing else changed**: with quality no longer wandering, the ten largest are replaced 0.01–0.13 times a second (1.71), the flow bubbles fall to a sixth, the bubbles of 40 px and more from 27 to 11. The goldfish's watching does not replace it, at twelve times the weight either (0.2–0.7).
- **bubble/6's tiring is an engine by itself** when it starts below where a giant settles: at 20 shares 3.1 replaced a second and a largest width 11.5 times the median, at 40 1.7 and 16.2, at 50 1.4 and 18.0, at 60 1.1 and 19.7 (no dice). It is the agents' own (holding too much tires), already in bubble/9, and needs no new rule. This is what §7 called "a drive" and did not yet have.
- **Taking a neighbour's object on with bubble/9's own tiring (80) ends in one object on 80–85% of the area within two minutes**; with the tiring at 50 the leader holds 22–37% and is overtaken, for ten minutes at least. The number of kinds still falls (228 → 110 in ten minutes).
- **The dispositions as built (a direction on a circle; taste 1) change little in any number taken**: the same picture with them off; the same at taste 3. One difference seen: strokes are answered more unevenly with tiring by disposition (peaks 17–47% against 15–28%).
- A mistake in the measuring, caught: one batch was run with the tiring switched off by a mistyped setting and showed two giants and one object; those runs were thrown out and redone.
