### objects/fields/tiers.ts

```
// 기호의 파티 (bubble/9, 2026-11-05): with the catalogue (catalogue/index.ts) there are hundreds of kinds, and the
// fields can no longer all sit at 512² on the GPU (bubble/8: one 512² RGBA16F layer and its mips per kind, ~2.8 MB,
// ~150 MB for 54 kinds; with ~550 kinds, ~1.5 GB). Nor does any object need them: a field is only as fine as the
```

### objects/fields/tiers.ts

```
// Measured 2026-11-05 on the opening state (1470 × 919 CSS px at 2 device px per CSS px, 1,053 objects drawn, 48
// kinds on screen): each kind's largest object wanted tier 3 for 17–19 kinds, tier 2 for 7–12, tier 1 for 9–13 and
// tier 0 for ~10. The pools below hold all of that, so the opening draws every object as exactly as bubble/8 did.
```

### objects/fields/tier-data.ts

```
 * simulation/2 (2026-11-25): its bubbles swell and burst
```

### objects/fields/bake-queue.ts

```
  // simulation/2 (2026-11-25): the frame's own thread,
```

### objects/fields/fields.ts

```
// 액체 모핑 (user, 2026-10-27): every object,
```

### objects/fields/residency.ts

```
   * Sharpening (user, 2026-11-06: liquid objects "suddenly, discontinuously" set solid): a layer moved to a finer tier
   * jumped from the coarse copy's blur to the fine copy's detail in one frame, which reads as a melt setting at once.
   * Now it starts as blurred as it was (`gained` mip levels over the fine copy's own) and sharpens over SHARPEN seconds.
```

### objects/fields/field-worker.ts

```
// and baked in the frame loop they stalled the first two seconds (measured
// 2026-10-27: fifteen frames of 100–167 ms). Asked
```

### objects/fields/field-worker.ts

```
(measured 2026-11-24 on the opening:
```

### objects/pass/turns.ts

```
 * done in 0.3 s and overshoots by about 1° (user, 2026-11-04: 조금 더 찰지게, then faster still while it never jumps).
```

### objects/morph/lab.ts

```
// 랩 (user, 2026-10-27): instead
```

### objects/morph/lab.ts

```
// 머무는 시간 0 (user, 2026-11-06, 2-A; bubble/7–8: 1.2 s): on to the next as one sets.
```

### objects/morph/liquid.ts

```
// 액체 모핑's settings (user, 2026-10-27): the
```

### objects/morph/liquid.ts

```
 * Three ways the raft's objects move on and set, kept side by side while the user decides (2026-11-06;
 * presets/families.ts: A1 opens on the first, A2 on the second; no preset holds the third since 2026-11-24; components/screen/bubble/docs/9.md):
```

### objects/morph/liquid.ts

```
 *   시계 · 굳음 — bubble/7–8's: every page moves on on its own beat every 14 s, a quick morph, set solid between
 *          (user, 2026-11-13).
```

### objects/morph/liquid.ts

```
// bubble/9 (user, 2026-11-06): 4 s, then 8 s (2026-11-07), no detail washed out (bubble/7–8: 2.4 s, 3.2); and as the user tuned bubble/8: a
// stronger sway 0.125 and ripples 0.78, no overshoot, the drop 0.91 high (were 0.05, 0.35, 0.18, 0.85).
```

### objects/morph/morph.ts

```
// 액체 모핑 (user, 2026-10-27; NOTES 1020: "사물은 한 사물에서 다른 사물로
// 터미네이터마냥, 파프리카마냥 액체상태에서 물화되며 morphing 되었다가 다시 언제
// 그랬냐는듯이 자연스럽게 상업적이고 완벽한 3d 오브제로"). The lineage is the
// T-1000
```

### objects/morph/morph.ts

```
/** A portion's way along its link (user, 2026-10-27): necking
```

### objects/morph/morph.ts

```
 * Liquid the whole way (bubble/9, user 2026-11-06: it used to set for 0.1–0.2 s mid-way between two quick morphs);
 * it sets
```

### objects/morph/morph.ts

```
set does not drop to solid for a frame and melt again (bubble/9, 2026-11-06).
```

### objects/morph/morph.ts

```
and back (user: 하트에서 각 오브제로), in turn
```

### objects/object-pass.ts

```
// spheres do (raft 이웃 반사): without them it showed only the room, a lone
// highlight on an empty coat, and read cheap (user: "너무 싼티남"). The
```

### objects/object-pass.ts

```
// bubble/7 (액체 모핑, user 2026-10-27): no meshes. Every object
```

### objects/object-pass.ts

```
// height it finds is written as depth, as the meshes' was.
//
// 2026-11-17: drawn twice into the raft's frame (foam.ts targets): first its heights alone, then its material, only
// where it is the nearest surface — large objects lie many deep, and every layer under the top one was shaded and
// thrown away. 2026-11-18: the first pass also writes which object won each pixel, and the second reads that before
// anything else, so a covered object's pixels cost one texel there (they read their fields a second time only to
// find themselves covered: 8 ms of a 22 ms frame with large objects). In its material
```

### objects/object-pass.ts

```
// bubble/9 (기호의 파티, 2026-11-05): with the catalogue's
```

### objects/kinds/parameters.ts

```
// 오브제 (user, 2026-10-25, a first trial): every page
```

### objects/kinds/parameters.ts

```
// bubble/7 (user, 2026-10-27): every object a field that can flow into any
// other (fields.ts, morph.ts): pages melt from one object into another now and
```

### objects/kinds/parameters.ts

```
catalogue/ (bubble/9's groups), shapes/
```

### objects/kinds/parameters.ts

```
// 페이지, AND not OR (user, 2026-11-03): the pages
```

### objects/kinds/parameters.ts

```
whatever is on (user, 2026-11-13; last,
 * so the others' indices stay).
```

### objects/kinds/parameters.ts

```
  // 왔다갔다 하는 것: 하트만 (user, 2026-11-14; $ 만 on 2026-11-13; SNS — hearts and likes — from 2026-10-25).
```

### objects/kinds/parameters.ts

```
  // 1.05 (user, 2026-11-13; 1.21 from the user's bubble/8 tuning, 1.2 on 2026-11-04): the goldfish keep out of the
  // drawn outline, not the bubble's disc (ObjectPass.pageExtent). The same under every setup (presets/families.ts).
  // simulation/3: 1.3 (user, 2026-12-04); simulation/2 keeps 1.05.
```

### objects/kinds/parameters.ts

```
  // 부풂 1.62 (user's bubble/8 tuning, 2026-11-06; 1.5 user, 2026-10-25; bubble/5 opens at 0.2).
```

### objects/kinds/parameters.ts

```
  // 각도: 똑바로 (user, 2026-11-13; 움직이는 방향 from 2026-10-25, 똑바로 tried and put back on 2026-11-12).
```

### objects/kinds/parameters.ts

```
  // Portions morph at both ends of their way (user, 2026-10-27).
```

### objects/kinds/parameters.ts

```
/** 각도 (user, 2026-10-25): all upright (as before), each its own
```

### objects/kinds/parameters.ts

```
(bubble/9's catalogue has hundreds of kinds; this runs per page per frame)
```

### objects/kinds/parameters.ts

```
 * moved on (bubble/9, user 2026-11-06: by the goldfish's attention, not a clock; simulation/attention.ts turns).
```

### objects/kinds/parameters.ts

```
 *   원    — simulation/3's, every kind that opens on;
```

### objects/kinds/selection.ts

```
// 선별 세트: about half of 기존 세트 (simulation/3's kinds), the ones
```

### objects/kinds/selection.ts

```
// The measures and the sheets of 2026-12-05: simulation/docs/4.md.
```

### objects/kinds/groups.ts

```
// 오브제 그룹 (user, 2026-11-03): what a page
```

### objects/kinds/groups.ts

```
// and SNS are the groups the first trials produced (bubble/5–7); they are test
// vocabularies, not the work's settled one, so groups are expected to come and
// go. 테크 로고 is the third: the industry's symbol marks (Claude's starburst,
// OpenAI's knot, Apple, NVIDIA's eye …), the marks SCC bubble/3's 기술 surface
// put on balls, here blown up into 3D objects themselves.
```

### objects/kinds/groups.ts

```
// 유명인 얼굴 (user, 2026-11-03) is the fourth group: sixteen faces of the tech
// industry as sculpted heads roaming the raft. 통화 기호 (user, 2026-11-03) is the
```

### objects/kinds/groups.ts

```
// 기호의 파티 (bubble/9, 2026-11-05): the catalogue's groups
```

### objects/kinds/groups.ts

```
They start off in the pages' mask, so the opening is bubble/8's. Their kinds' ids are
```

### objects/kinds/groups.ts

```
(catalogue/types.ts); bubble/5–8's kinds are made by `source` alone.
```

### objects/kinds/groups.ts

```
      // 로봇 (머리), 테슬라 로드스터, 챗봇 말풍선 off by default (user, 2026-10-26); 원숭이 JPEG too (2026-10-25).
```

### objects/kinds/groups.ts

```
      // simulation/4: each from the artwork a platform ships (shapes/sns.ts); 댓글 on and 공유 added.
```

### objects/kinds/groups.ts

```
/** bubble/5–8's groups and kinds, by their literal ids. */
```

### objects/kinds/groups.ts

```
/** Every group, bubble/5–8's first, then the catalogue's in its order. */
```

### objects/kinds/groups.ts

```
(bubble/5–8's groups: one, unnamed)
```

### objects/shapes/face-table.ts

```
/** Measured by eye on 2026-11-03 (see the header). */
```

### objects/shapes/gpu-card.ts

```
// The GPU as hard-surface product, not a balloon (user, 2026-10-25: the
// inflated card was "별로 hyperreal 하지 않음"): a triple-fan
```

### objects/shapes/models.ts

```
// The hard-surface objects (user, 2026-10-25: "휴머노이드 로봇 (Optimus/
// Figure), 로봇개 (Spot), VR 헤드셋,
// 원숭이 JPEG (Bored Ape), 로켓" — since 2026-10-27 Starship —, and a Tesla Roadster in place of a robot vacuum that read only as a
// disc: "차라리 빼고 테슬라 로드마스터를 넣자"), each modelled
```

### objects/shapes/models.ts

```
(the ship, 2024–25 flights; user, 2026-10-27: the 🚀 did not read as a "hyper real
 * spacex rocket"): a stainless-steel
```

### objects/shapes/marks.ts

```
// 테크 로고 (user, 2026-11-03): the industry's
```

### objects/shapes/marks.ts

```
as SNS's heart does. SCC bubble/3
// (기술) had them as flat marks on balls of their brand colour; OpenAI and
// Windows are the paths it used (OpenAI's is Goldfishes' company-logos
// openai.svg; Windows the four panes), the rest as simple-icons ships them.
```

### objects/shapes/faces.ts

```
// 유명인 얼굴 (user, 2026-11-03): sixteen faces
```

### objects/shapes/faces.ts

```
// The first trial (one egg for every head, the photo's luminance engraved on
// it) read as sixteen identical death masks (user: "다 똑같은 두상에 얼굴만 대충
// 하지 말고, 다 각기 다른 유명인들의 3d scan 두상이 명확히 들어나도록 제대로").
// Now a head is, per person:
```

### objects/shapes/faces.ts

```
checked one by one on a contact sheet (2026-11-03);
```

### objects/shapes/currency.ts

```
// 통화 기호 (user, 2026-11-03): eight currency
```

### objects/shapes/currency.ts

```
// its glyf table on 2026-11-03 by a throwaway reader:
```

### objects/catalogue/relief.ts

```
// A relief (types.ts ReliefMake) baked into a field as bubble/5–8 make every object: a volume the material covers
// whole (bubble/9, user 2026-11-05: the first relief — flat slabs, engraved lines, each layer's own paint — let the
// kinds' own colours and lines show through the material and had no volume; components/screen/bubble/docs/9.md). Each layer
```

### objects/catalogue/relief.ts

```
readable (user, 2026-11-05). */
```

### objects/catalogue/index.ts

```
// Removed (user, 2026-11-05; components/screen/bubble/docs/9.md): AI 아키텍처 and 공학·수학 기호 (flat line diagrams with no volume),
// 카지노·주화, 하드웨어·인프라, 인프라·하부구조 and 달러·센트 (a real bill and cent as relief: read as neither; code removed).
// 금붕어의 천적 (61 kinds, 2026-11-12) was added and removed the same day (user: too cheesy, all over the place; code removed;
// components/screen/bubble/docs/9.md has the failure record). 주식 종목 (24 tickers as lettering) removed 2026-11-12 with its code and
// its Geist outlines (user: text is to be avoided from now on wherever possible).
```

### objects/catalogue/types.ts

```
// 기호의 파티 (bubble/9, user 2026-11-05): the catalogue
```

### objects/catalogue/types.ts

```
merges them with bubble/5–8's groups, so
```

### objects/catalogue/types.ts

```
as every bubble/5–8 object (docs/agent-onboarding.md,
```

### objects/catalogue/ui.ts

```
// 정보의 포장 (UI) (bubble/9 기호의 파티, user 2026-11-05): the UI icons
```

### objects/catalogue/apps.ts

```
// 앱 아이콘 (bubble/9 기호의 파티, user 2026-11-05): about
```

### objects/catalogue/apps.ts

```
  // bubble/9 (user, 2026-11-05): the icon is its mark alone,
```

### objects/catalogue/ai.ts

```
// AI 스타트업 (bubble/9 기호의 파티, user 2026-11-05): the marks
```

### objects/catalogue/ai.ts

```
 * Left out (user, 2026-11-05: marks against the object rules go): hairline, wireframe and dot-grid marks with no
 * volume to blow up (docs/agent-onboarding.md, object party rules). Their data stays above for the record.
```

### fish/goldfish-scene.ts

```
// For a thousand fish (2026-11-03) the drawing is the same, done more cheaply:
```

### fish/goldfish-scene.ts

```
// worked out again only when what it comes from changes (Look, 2026-11-18).
```

### fish/goldfish-geometry.ts

```
/** The full geometry (as before), and a lighter one. */
```

### fish/lifecycle.ts

```
// The goldfish's lifecycle (bubble/4, user 2026-10-22). A fish
```

### fish/lifecycle.ts

```
die and are replaced; 0: they live for ever (bubble/3). */
```

### fish/lifecycle.ts

```
0 (the default, user 2026-11-07): it keeps
```

### fish/lifecycle.ts

```
/** The lifecycle off (bubble/3: nobody wears down):
```

### fish/palettes.ts

```
모노크롬 is left out (user, 2026-10-11). */
```

### fish/goldfish.ts

```
// Goldfish around the raft (added 2026-10-09): the names the rest of bubble/9
// imports,
```

### fish/model.ts

```
/** Raised from 400 to 1,000 (user, 2026-11-03); the school steps off the main thread (school-thread.ts). */
```

### fish/school-thread.ts

```
// The school off the main thread (user, 2026-11-03: a thousand fish with no
// cost to the frame).
```

### fish/school-core.ts

```
(bubble/8, 2026-11-05: `next build` hung
```

### fish/school-core.ts

```
// (simulation/2: attention.ts also reads rules/disposition.ts, which imports nothing.)
```

### fish/school.ts

```
// Goldfish around the raft (added 2026-10-09). An adaptive
```

### fish/school.ts

```
  /** Off (bubble/3) until the scene says otherwise. */
```

### fish/exposure.ts

```
 * closed counts as open and is searched as before.
```

### objects/object-pass.ts

```
    // Once a frame (it was asked again at every plan), and its answer made once.
```

