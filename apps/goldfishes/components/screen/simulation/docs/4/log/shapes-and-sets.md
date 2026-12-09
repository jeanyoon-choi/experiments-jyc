# simulation/4 · Shapes and sets: what a page is shown as

A record: dated entries in the order they happened, with the artist's words; nothing here is rewritten when a later entry changes it. What the route is now: [simulation/4](../../4.md). The other records: [the log's index](./README.md).

## 세트: 원 and 선별 (2026-12-05, after 무정형 was removed)

The artist: **"무정형 세트 제거, 다시 디폴트 기존 세트로 - 그대신 기존 세트 하나랑, 기존 세트 중에서 과하게 분리되거나 과하게 오목하거나 볼록성 충족하지 않은 애들 한 50% 정도 제거한, 50% 선별 세트 (하나하나 오브제 보면서 체크해서) 두가지 옵션으로. 즉 원옵션, 그리고 선별옵션".**

- **무정형 is gone** with its code (`objects/shapes/amorph.ts`, `objects/catalogue/amorph.ts`) and so is 계속 변함 (`drift`), which existed for it. The section below stays as its record. (계속 변함 was a clock: bubble/9 had already ruled "No clock" — morphs follow the goldfish — and the lead had not read that.)
- **원** is simulation/3's kinds as they open (302 on, with 유명인 얼굴). The opening.
- **선별** is 146 of those 302 (48%): the ones that are one plump body. Choosing a set writes each kind's on or off and nothing else; a kind switched by hand afterwards shows the row as 직접 고름.

How 선별 was chosen. Every kind but the faces was baked as the raft bakes it and measured (`study/kinds.ts`): how many separate pieces, how many holes, and the share of its convex hull it fills ([kinds.tsv](../kinds/kinds.tsv)). Then each was looked at on a contact sheet beside those figures: [테크 하이프](../kinds/tech.png), [SNS](../kinds/sns.png), [테크 로고](../kinds/logo.png), [통화 기호](../kinds/currency.png), [정보의 포장 (UI)](../kinds/ui.png), [앱 아이콘](../kinds/apps.png), [AI 스타트업](../kinds/ai.png), [AI 슬롭](../kinds/slop.png). The figures alone would have kept 85 (one piece, no hole, hull share ≥ 0.6) to 168 (two pieces, one hole, ≥ 0.45); the eye decided between.

| Left out | Examples |
| --- | --- |
| In pieces | the spinners, 일시정지, 신호, 와이파이, 캘린더, Windows, NVIDIA, Chrome, Drive, wordmarks (Uber, eBay, BeReal, zomato) |
| A ring or a line | @, #, +, ×, ✓, 검색, 전원, 링크, 첨부, Instagram, Meta, Threads, X, OpenAI, Target, Gojek, Airbnb |
| Deeply hollowed | 휴머노이드, 로봇개, AI 반짝이, Claude's starburst, most of AI 슬롭's figures on thin legs |

Kept though a little hollow: glyphs and letters drawn as one thick tube (통화 기호 whole; Gmail's M, Naver's N), heads with eyes (Reddit, Discord, Android), a disc with slots (Spotify). By group (SNS has since become four, all kept): 테크 하이프 3 of 8, SNS 2 of 2, 테크 로고 6 of 14, 유명인 얼굴 16 of 16, 통화 기호 8 of 8, UI 35 of 51, 앱 아이콘 36 of 102, AI 스타트업 31 of 81, AI 슬롭 9 of 20.

Captures, a minute after opening and twenty seconds after choosing: [원](../set-all.jpg), [선별](../set-selected.jpg). **What "looked at one by one" was:** each kind's baked form on a plaster-lit sheet, not each kind in 랩 under the material — bubble/9's record says a contact sheet is not acceptance, and this is a selection among kinds already accepted, not new kinds; if a kept kind reads badly under 2D 이미지 the sheet would not have shown it. With 처음 유행 수 6 the raft shows six kinds at a time, so one capture shows little of either set. **Not judged by the artist.** Borderline, and the artist's to move: the two thumbs (a separate cuff), 설정's gear (a hole), Roblox (a hole), the glyph letters.

## SNS: the four signs from the platforms' own outlines (2026-12-05)

The artist: "페이지 모양 SNS (like, heart) 대해 - 지금 원래부터 고칠려했는데 - 너무 인조적임. 제대로 sns 의 like, comment, heart 등 아이콘 (comment 도 추가해도됨, share 도) 를 정확히 보고 … '랩' 에 가서 하나씩 보면서 제대로 셋업 하도록. 지금 처럼 엉망으로 입체처리하고 하트처리하면 절대로 안됨"; filled forms ("꽉 찬 형태지"); "플랫폼 원본을 정확히 웹에서 찾고 다운로드 하고, svg 자체의 완전 완벽한 데이터를 얻되 그거의 구현을 그대로 멍청하게 재현보다는 3차원 상에서 이 아이콘 상에서 봤을때 자연스러운 모양이도록".

**What they were** (bubble/5–6, `objects/shapes/shapes.ts`): none came from an icon. 하트 was a formula's curve, 댓글 an ellipse with a triangle joined on, 좋아요 a thumb put together from six capsules. [The three on a sheet](../sns/before-sheet.png).

**Where the outlines are from.** No platform publishes its interface icons as files (TikTok's open release is a typeface; Meta's brand pages hold the logo). So TikTok's were read from its own page: `tiktok.com/foryou`, the icons of `data-e2e` `like-icon`, `comment-icon` and `share-icon` (viewBox 0 0 48 48, filled), their path data copied whole on 2026-12-05. Facebook's thumb could not be had: its page stops at a log-in and the icon there is not path data. The thumb is Material Symbols' `thumb-up` (filled 400, Apache-2.0), which the repository already holds for 정보의 포장 (UI) — **a different source from the one agreed (Facebook's), the artist's to accept or replace.** Nothing was downloaded as a file.

**What a flat sign's parts become in a body** (`objects/shapes/sns.ts`; each is a relief, blown up as 테크 로고 and 통화 기호 are):

| | made as | in 랩, 맥시멀 믹스, set |
| --- | --- | --- |
| 하트 | one balloon over TikTok's outline | [capture](../sns/lab-heart.png) |
| 좋아요 | the hand and its cuff joined across the gap the flat sign leaves between them, the gap kept as a crease pressed in | [capture](../sns/lab-like.png) |
| 댓글 (now on; off since 2026-10-26) | the bubble one balloon; the three dots, cut out of the flat sign, pressed in as dimples, so the body has no hole | [capture](../sns/lab-comment.png) |
| 공유 (new) | one balloon over the arrow | [capture](../sns/lab-share.png) |

[The four on a sheet](../sns/sheet.png): each one piece, no hole. Seen by the lead in 랩 one at a time (자동 넘김 off, each left to set): the heart and the arrow are full and round; the bubble is full, its dimples a little like set-in studs; **the thumb is the weakest** — Material's thumb is drawn with straight sides and square corners at the cuff, and blown up it keeps them. Tried on the way: the two pieces as they are (two bodies), then joined with nothing to mark the cuff (read as a flag, not a thumb). **Not judged by the artist.** Not looked at: the four under 2D 이미지 one at a time (in 랩 under it a body is too dark to tell), in the raft, as 왔다갔다 하는 것, or in the other materials. 저장 (TikTok's bookmark) was read from the page too and not made: it was not asked for.

### The SNS signs again, from Instagram (2026-12-07)

The artist: "코멘트 아이콘 같은 경우 - 지금 이상함, 가운데 점 3개도. 그거 말고 ig 기준으로 통일 제대로". TikTok's comment (a bubble with three dots pressed in) read as odd.

하트, 댓글 and 공유 are now Instagram's own path data, read from its web post view on 2026-12-07 (the icons labelled Like, Comment and Share on a public reel's page, viewBox 0 0 24 24; `objects/shapes/sns.ts`). Instagram draws them as outlines, and a body is the outline filled: the heart is the outer contour of the Like outline; the comment is the Comment outline filled, with no dots; the share is the paper plane filled, its one inner line pressed in as a crease. **좋아요 is still Material Symbols' thumb: Instagram has none** — put to the artist.

Seen: [the four baked, plaster light](../sns/instagram-sheet.png) (`study/kinds.ts`). Not seen in the route, in a material or in 랩 (the automation browser could not open the local site that day).

## 무정형: the shapes (`objects/shapes/amorph.ts`) — removed 2026-12-05

The definition, each clause held by `amorph.test.ts` for every kind:

- **one body**, **no hole** (its outside is one region: a disc's topology, never a ring's);
- **plump**: every part is a run of overlapping discs joined by a smooth union, so nothing is thinner than its smallest disc and every end is round; blown up as one membrane (`fields.ts` `fieldOfFill`, as 테크 로고 was) it bulges everywhere, as a bubble does;
- **not a circle**: a lumpy body (two or three unequal discs) with two to four lobes reaching out of it;
- **names nothing**: no symmetry, no equal spacing, no repeat — the lobes' count, directions (never nearer than 50°), lengths (one long, the rest shorter by different shares), widths and bends are drawn apart from one another.

24 kinds, each a seed. First sheet: [the 24 as first drawn](../amorph-first-sheet.png). Seen by the lead on it: seeds 9 (a bird or arrowhead) and 24 (a cross) named something; both were left out and 25, 26 taken in (**those two were not looked at on a sheet**, only in the raft among the others).

**계속 변함** (`drift`, 오브제 → 모양; 0.9): every bubble moves on to another kind of its own accord, each on its own beat, 0.9 of a morph's length apart, so one morph has just arrived when the next begins and the liquid never sets (below 0.86 a retargeted morph would jump; the slider is held to that). While it is on a bubble's shape is its own and the clock's, **not its face's**: the face still decides its picture. 0 is simulation/3's behaviour.

**The first version of this removed simulation/3's groups from the folder outright** (their modules deleted, one group left). The artist then asked for both sets to choose between (7). They were copied back from simulation/3 unchanged, and 무정형 is the last catalogue group beside them. **세트** (오브제, top) writes three values at once — the pages' groups, 왔다갔다 하는 것, 계속 변함: `무정형` (무정형 alone, 무정형, 0.9) or `기존 세트 (simulation/3)` (every other group, 하트만, 0). Going between them is a morph like any other. Under 무정형 no heart, cloud or other sign is drawn anywhere (the portions were 하트만 until this). Seen by the lead: both sets, switched back and forth once in the raft.

Captures: [the first version in the raft, 800's values on 300 bubbles](../first-amorph-800-defaults.jpg); [six trends, a minute after opening](../six-trends.jpg), [close](../six-trends-close.png).

**Not established:** whether these read as the artist's "비정형적인, 뉴런과도 같은" (the lead kept them thick so they stay 볼록; nothing thin or branching was tried); the motion was watched only as stills seconds apart; the feed sends "Bubble" for every 무정형 kind (a shape that names nothing has no keyword), which the mobiles have not been checked against.

## Tech hype group and Chinese-character icons removed (2026-12-07)

The artist: "이건 정보나 새로운 소문이나 이런게 유통되는, 골드피시의 정보 유통의 vehicle 이 아니라 정보의 대상이다". What a page is
shown as is the vehicle the goldfish's information travels in; these kinds were what the information is about.

- **테크 하이프, the whole group** (`tech`, the first built-in group): its 12 kinds — `sparkle`, `cloud`, `gpu`, `robot`,
  `humanoid`, `robotDog`, `roadster`, `headset`, `ape`, `rocket`, `chat`, `spinner` — and the code only they used:
  `objects/shapes/models.ts`, `gpu-card.ts`, `inflated-parts.ts`, `inflate.ts`, `fitted.ts`, `shapes.ts` (`shapeOf`),
  `shape-types.ts` (`MeshKind`, `ShapeMesh`), `objects/fields/rasterise.ts` and `fieldOfMesh` in `fields.ts` (the mesh
  bake), and the kind sources `inflated` and `model`. The catalogue's `uiSpinner` and `uiCloud` are other kinds and stay.
- **Four app icons drawn as Chinese characters** (`objects/catalogue/apps-icons.ts`, 중국): `appAlipay`, `appMeituan`,
  `appXiaohongshu`, `appZhihu`, with their simple-icons imports. The subgroup's other six stay; `apps-paths.ts` held
  nothing of theirs.
- **Kinds:** 288 → 272 (앱 아이콘 102 → 98; 272 open on, the four that were off were all 테크 하이프's). 선별: 139 → 136 (the
  three it kept of 테크 하이프).
- **Masks:** a group's bit is its place in `GROUPS`, so every pages mask and every portions index moved down by one.
  Nothing stores them as numbers but the presets' digests (`presets/presets.test.ts`), recorded again; each old digest
  was checked to be the new state with `pages` doubled and `portions` one higher, so nothing else in a preset changed.
- **Unchanged:** the headless run (`SEED=1 PAGES=800 … study/ladder.ts answer`: peak 16.8% after 57s, +30s 7.2%, +60s
  13.3%; the default and `stroke` runs line for line).
- **To retrieve it:** simulation/3 and the versions before it still hold all of this code, as does this folder's git
  history. Earlier sections of this file that name these kinds or files describe the state at their date.

## 오브제 panel: a whole group on or off (2026-12-09)

The artist, on choosing kinds: "너무 이상하고 불편함. 나는 한 카테고리에 다른거 다 끄고 하나만 선택하고 싶은데 모두 해제 옵션도 없고 다 일일이 들어가서 꺼야함. 말이 안됨."

What it was: 모두 켬 / 모두 끔 stood only in a catalogue group's subgroups, so leaving one kind of 정보의 포장 (UI) on meant opening its eight subgroups and pressing 모두 끔 in each; the first four groups (SNS, 테크 로고, 유명인 얼굴, 통화 기호) had neither chip, and a fold's summary said only "세부".

What it is now (`panels/object/kind-folds.tsx`, `panels/kind-chips.tsx`): every group's fold opens on 모두 켬 / 모두 끔 for the whole group (the subgroups keep theirs), and every fold's summary says how many of its kinds are on ("정보의 포장 (UI) · 0/51"). One kind alone: 모두 끔, then that kind. Checked in Brave: the group's 모두 끔 took 정보의 포장 (UI) and its eight subgroups to 0, 모두 켬 back to 51/51. Not yet seen by the artist.
