# History removed from code comments (4-stage-logic: loop, rules, raft, web, model, simulation, state, spread, link, study)

## loop/frame-loop.ts (now loop/pacing.ts)
- `/** Device pixels a CSS px at most: 1.5 unless the address asks (`?ratio=2` is simulation/3's canvas, `?ratio=1` coarser). */`

## loop/frame-loop.ts (now loop/types.ts)
- `/** bubble/7: the raft (군집), the raft with 전파, or the 랩's one object. */` (on `LoopSettings.mode`)

## raft/layout.ts
- Header: `// Browser-side geometry for a raft of soap bubbles (from 7-glsl-3's copy).`
- In `idealLength` (now raft/bodies.ts): `// 7-glsl: .42 of the area; far less here, so repulsion is short-ranged and the bubbles pack into foam instead of spreading apart.`

## loop/media.ts (header, lines 8-38 replaced by a description of the code as it is)
```
// 흐름 버블: a portion taking the picture of the bubble it is passing over, flooding in, was tried on 2026-12-04
// (artist: "흐름 버블은 항상 지나가는 그곳의 dominating texture로 계속 바뀌도록") and taken out the same day ("방금
// 그 기능 개구림. 빼자"): simulation/docs/3.md.
//
// 놓는 방식 → 같은 유행 무리에 한 장: where a picture lies. Three ways were tried on 2026-12-04:
//   1. over bubbles that touch and hold the same picture — the artist: "맞닿았는데도 전혀 안 함" (touching is
//      rare: the objects are smaller than their discs, and few neighbours hold the same picture);
//   2. over every bubble that holds the picture, wherever it is (artist: "그 해당 이미지 있는 버블들 쭉 계산하고 걔를
//      커버할 만한 텍스처 … 그 안에 버블") — a picture's bubbles are scattered over the whole raft, so every copy
//      was as large as the raft and a bubble showed a patch of colour; the artist: "이미지 위치를 잘 계산하고";
//   3. this: bubbles that hold the same picture and are *near* one another (their centres within NEAR times their
//      radii's sum, touching or not) are one group, and one copy of the picture lies over the group — its middle
//      theirs by area, as large as reaches the furthest of them. A bubble with none near holds the picture whole.
//      The copy was first cut to 0.8 of that reach (artist: "완전 boundary를 literally 잡는다기보다는 가운데부터 80%
//      정도 cut"); seen, the artist: "80% … 하고 나서 오히려 안좋은것 같음, 이거 100%로" — COVER is 1 now: the copy
//      lies over the group's whole reach.
//
// 구역 (artist, 2026-12-04: "일종의 '구역'제로 해서 — 얘네가 하나만 동떨어져 있다면 주변에 dominate한 구역에 조금
// 스며들도록"; the aim: "이미지들의 콜라주적인 모습이 스무스하게 잘 보이는 느낌", "지금은 텍스쳐가 별로 안 읽힘"): a
// bubble that holds its picture alone looks for the groups (two bubbles or more) with a member within ZONE times
// their radii's sum and takes the one of the most area as its zone. The zone's picture, laid where the zone's own
// copy lies, seeps into the bubble from its rim (media.ts); how far is eased, and starts again from nothing when
// the zone's picture is another.
// Fewer, larger pieces were tried next (NEAR 3, ZONE 4, 구역 over the whole bubble at 0.85) and undone the same
// day (artist: "갑작스런 그런 change 하지 말라 했지? 더 이상해짐. change 할 때는 항상 부드럽게 흘러가야"); NEAR stays a
// slider at 2.2. From that: nothing here may jump. A zone's picture is never swapped while it shows — the old one
// seeps out first, and the new one is taken only once it is gone; where a group's picture lies follows slowly
// (EASE 1.5 a second, was 5: a group that gained a bubble lurched).
// Where it lies is eased per bubble, so it slides as a group gains and loses bubbles instead of jumping. The groups
// are found again only every REGROUP frames (artist: "계산이 너무 많이 들면 안 되게끔"; they change slowly and the
// easing covers the steps), and not at all under the other two 놓는 방식.
```

## loop/draw.ts
```
      // simulation/2: every bubble is shown as its face
```

## loop/track.ts
```
  /** simulation/2: the last stroke's object
```

## rules/bubbles.ts
```
The two have nothing to do with one another in content (artist, 2026-11-25: the disposition is the bubble's,
// not the sign's; the objects will all change); they only travel together. A bubble that changes takes both from the
// bubble that sends it the most (artist, 2026-11-24: "the object of the neighbour that sent the portion"); a stroke
```

## rules/disposition.ts
```
a direction on a circle, kept as its two numbers
// (artist, 2026-11-25: simple parameters, to see the feeling; nothing semantic, nothing taken from the objects, whose
// vocabulary is not settled). **To put
```

## raft/defaults.ts
```
// The raft's own constants (they were in settings.ts, which brought the look, the panels' tables and every preset in
// under the layout).
```

## raft/defaults.ts
```
area = displayed rank × this. 0.4 (user, 2026-10-12; /2 keeps 0.3). */
```

## raft/defaults.ts
```
/** Two echo chambers from the start (user, 2026-10-11); bubble/2 starts with one web. */
```

## raft/display.ts
```
small pages may cluster (as in 7-glsl-3): a page's
```

## state/schema.ts
```
/** bubble/7: the raft (군집), the raft with 전파
```

## state/schema.ts
```
(네트워크 → 흐름 버블 끔; user, 2026-11-12);
```

## state/opening.ts
```
  // bubble/8: bubble/7's opening (크롬: its white ground, studio, light and view) on 맥시멀 믹스; 버블 면적 0.8 (user,
  // 2026-11-07; bubble/8 0.6, was 0.55). 팔레트 2 (코팅색) with 색 섞음, so every sphere and object takes its own
  // coat, and 부분 나눔 0 (user, 2026-11-11; were 팔레트 0 맥시멀, one coat, 부분 나눔 0.25).
  // simulation/3 (2026-12-04): the same look with 2D 이미지 as its material (render/materials/media.ts); 맥시멀 믹스's
  // values stay under it, so choosing that 재질 again shows simulation/2's opening.
```

## state/opening.ts
```
  // 속도 3 (was 2.2).
```

## state/opening.ts
```
품질에 주는 영향 20 and 영향 상한 9.1 (were 0.52, 1.5): the pages
```

## state/reducer.ts
```
// 기본값 2 (user, 2026-10-11): the defaults (fish included) on a mid grey (#5e5e5e) instead of black; a button in the goldfish panel, not the default.
/** 기본값 (the goldfish panel's): bubble/1's black. */
```

## state/controls.ts
```
(네트워크, its first fold; it was 비주얼 → 라프트's until 2026-11-12): what it shows
```

## spread/controls.ts
```
// Measured at 0.6 and 2.5 s (2026-10-27): the whole raft in 20 s; now a hop takes several seconds.
// Every page catching it fades again after 20 s on average (user, 2026-11-04); bubble/7 kept it for ever.
```

## spread/contagion.ts
```
// 전파 (user, 2026-10-27: "특정 추가 버블이 특정 컬러를 가지고 들어오면 그
// 컬러에 의해 차근차근히 전파되는 … 점차 전염이 되는 말 그대로 cas"). A page
// that comes in carries a colour of its own — and, if asked, an object of its
// own — and passes it on. The newcomer is placed by hand (user, 2026-10-27:
// "색 선택 … 선택한 이후에, 화면 아무데나 클릭하면 그 오브제가 나오는거 … 그 색에 맞춰서
// 쭉 전파"): a colour and an object are chosen in the 전파 panel, and a tap puts
// a new page there carrying them.
```

## spread/contagion.ts
```
SNS by default, hearts and likes (user, 2026-10-27). A mask over GROUPS like
```

## spread/contagion.ts
```
any combination mixed (user, 2026-11-03); 0 bubbles.
```

## spread/contagion.ts
```
Int16: bubble/9's catalogue has hundreds of layers. */
```

## spread/contagion.ts
```
passes through the colours between them. Before, its
    // colour switched at once and its amount fell to 0 and rose again: with several strains about, pages flickered
    // from one colour to silver to the next (user, 2026-10-27: "너무 갑작스럽게 애니메이션 없이").
```

## link/feed.ts
```
// 연결 (user, 2026-10-27): bubble/7 as the main screen of socket feed/1. Each
```

## link/feed.ts
```
On by default (first
// opt-in behind `?feed`, which left the phones empty: user, 2026-10-27);
// `?feed=0` turns it off.
```

## link/feed.ts
```
and even when it never let go in between (user, 2026-10-27).
```

## simulation/emitter.ts
```
/** 오브제 (bubble/7): each portion
```
