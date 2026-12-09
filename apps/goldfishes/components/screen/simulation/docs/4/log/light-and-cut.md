# simulation/4 · The pictures on the bodies: cut, light, grading, visibility

A record: dated entries in the order they happened, with the artist's words; nothing here is rewritten when a later entry changes it. What the route is now: [simulation/4](../../4.md). The other records: [the log's index](./README.md).

## 오리는 방식 (`mediaCut`, 비주얼 → 2D 이미지)

What a body is to the picture it is cut from. All read the picture the same number of times; none lays a colour or a pattern over it (simulation/3's second try, and the standing rule against drawn motifs). 렌즈, 광택, 덩어리의 명암, 번짐 still scale each.

| | what it does | from simulation/3 | capture |
| --- | --- | --- | --- |
| 젖은 몸 (지금) | the fifth's rendering, unchanged; the opening | kept by the artist over the sixth | [0](../cut-0-wet-body.jpg) |
| 오린 종이 | the picture as printed, cut by the outline: no bend, no light | the sixth's flat rendering, which the artist set aside ("이전이 더 나았다"); here again now that the outlines name nothing | [1](../cut-1-cut-paper.jpg) |
| 유리 돔 | as printed under a clear dome: no bend, the gloss on top, a third of the shading | the lead's note on the eighth: the bodies bend their pieces and are dark between, so which picture it is cannot be told | [2](../cut-2-glass-dome.jpg) |
| 돋보기 방울 | the picture read nearer the body's middle the steeper the surface (렌즈 × −1.6), more gloss, half the shading | — | [3](../cut-3-magnifying-drop.jpg) |
| 간유리 | out of focus with the body's thickness: sharp at the rim, colour at the middle | the artist's "경계간 blurry (GLSL 액체적 처리)", taken from the borders to the whole body | [4](../cut-4-ground-glass.jpg) |

Seen by the lead in those stills (the same raft, seconds apart): 오린 종이 and 유리 돔 are the two in which a picture can be read at once; 돋보기 방울 bends more than 젖은 몸, not less, and reads as liquid, not as a magnified picture; 간유리 differs little from 젖은 몸 at this size. **The artist, having tried them: "젖은 몸, 돋보기 빼고 다 지우셈. 다 병신이고."** 오린 종이, 유리 돔 and 간유리 were removed the same day (code and chips); then, an hour later, "오리는 방식 젖은 몸만 두어라": 돋보기 방울 went too and with it the choice itself. The table and captures stay as their record. For the next agent: flat and readable was not what was wanted — twice now (simulation/3's sixth, and these). Not tried: anything that changes the picture's colour or prints it (halftone, posterising) — left out as drawn motifs.

## The light on the pictures (2026-12-05, after the above): one try rejected, then 광택 0

The artist: "가장 싸보이는게 — 빛이 그대로 반사돼서 그 테두리에 보여버림. 이게 제일 이상한 부분"; "그 각도 조차도 다 일정해서".

**The lead's first answer, rejected.** It took the complaint to be about the rim and about the angle, and added two values: 테두리 반사 0 (the Fresnel term off, so the gloss did not grow towards an outline) and 빛의 각도 1 (each body's room turned about the line of sight by its own angle). Capture: [whole](../no-rim-own-angle.jpg), [close](../no-rim-own-angle-close.png). The lead reported the bright lines gone. The artist: **"지랄. 지금 더 이상해진거 알아? 더 빛 반사가 선명해짐"; "더 이상해지고, 전혀 핀트 못맞추고 있음"; "차라리 이전 /3 버전이 덜 인위적이라는 생각이 들 정도임"; "도대체 이미지 위에 왜 빛이 비추냐고, simulation/2처럼 그냥 자연스럽게 못하냐고"; "왜 반사가 돼서 이미지 텍스쳐를 부자연스럽게, 인위적으로 만드냐고."** Both values were removed the same hour (code and sliders). What was wrong: the question was never where the light fell but that the room's lamps lay on the pictures at all — white patches, nearly sharp (`envAt` at 0.06), on every body; with the rim's darkening gone they stood out more.

**The second answer, rejected: 광택 0.** Capture: [whole](../no-gloss.jpg), [close](../no-gloss-close.png). The artist: **"너 미쳤어? 지금 완전히 2차원 이미지가 되었고 - 이전의 모든 필링과 입체적이면서도 blurry 하면서도 신비로운 느낌이 아예 없어졌잖아."** Put back to 0.7 at once; of that: "지금 0.7 되어버리면 광택 다시 있어서 … 납작하되 너무 납작하지 않은게 필요함", "광택 0.7은 '전혀' 답이 아니다 이전의 기준점일 뿐".

**What the artist then said was wanted**, asked and answered in words before anything more was built: "2식 반사가 있어야지 당연히"; "지금처럼 무식하게 이미지 집어넣는게 전혀 아니라니까?"; "이런 연출적 옵션이 있어야함 — 이전 옵션, 현재 옵션, 개선 옵션 이런 식으로"; "이건 인위적이라고. 이걸 개선하면서도 제대로 입체감 있으면서 탱글탱글하고 재밌게 만들어야한다고"; "예를 들어 - 빛 반사 각도나 이렇게 되는걸 더 다양하게 한다던지, 어떤 자연적인 효과가 절실히 필요하다고". And of how the lead had worked: "bubble/9 쪽에서 당연하게도 너가 .md 와 레코드 보면서 어떤 이터레이션 있는지 참고했었어야함"; "막히는 지점 있거나 나의 instruction 정확히 알려면 이전 simulation/3 의 기본적 계보와 어떤 앞선 시도들 있었는지 제대로 읽었어야 할거 아니야". **The lead had not read bubble/9's record** ([9.md](../../../../bubble/docs/9.md): 이웃 반사 in every material, 2026-11-17 — the mirror of neighbours is always out of focus because a sharp hit "read as torn stickers"; LSD's three passes — nothing drawn, the object's seeing changes) before any of the above.

**Now: 빛, four to go between** (`mediaLight`; a row of the material's own chips, so choosing one changes the light and nothing else). 광택 and 덩어리의 명암 scale all of them.

| | what | capture |
| --- | --- | --- |
| 현재 · 은은한 빛 (the opening until 2026-12-06, when the artist made 이전 the opening) | the room in the gloss far out of focus (0.7), so no lamp is mirrored; 광택 × 0.43, 덩어리의 명암 × 1.33 | [whole](../light-0-soft.jpg), [close](../light-0-soft-close.png) |
| 이전 · simulation/3 | the room alone, nearly sharp (0.06); the reference | [close](../light-1-simulation-3-close.png) |
| ~~개선 · simulation/2식 반사~~ (rejected, replaced) | `mirrorOf`, as 맥시멀 믹스: the room and the neighbouring bodies, out of focus (0.2); each body's room turned its own way, far. **The artist: "여전히 존나 인위적이고 오히려 더 인위적인거 안보이니?"; "반사 입체감 제대로 살리면서 전혀 인위적이지 않게, 자연스럽게. 좀 '생각'이라는걸 해라 땜빵 하지 말고".** | [whole](../light-2-mirror.jpg), [close](../light-2-mirror-close.png) |
| 개선 · 그림이 곧 빛 (거울) | one light only. The lead's reading of why every form before read as made: a photograph already holds its own light, and a second light (the studio's lamps) was laid over it, each telling a different thing. bubble/2: "no diffuse light at all: the form is read only through the room it reflects"; bubble/3 gave a mirror a picture for a room (환경 일론 머스크). So the body is a mirror and the picture is its room: each point shows what its slope turns it to (렌즈 × 2.4), so the picture gathers towards the rim and goes out of focus there; the rim falls dark and shows the body beside it (`neighbourAlong`, out of focus). No lamp, no gloss: the picture's own light parts are the only highlights | [whole](../light-2-picture-mirror.jpg), [close](../light-2-picture-mirror-close.png) |
| 입체 · 소프트터치 (bubble/9식) | added after the artist said of 현재: "보존, 그러나 이건 너무 입체감 부족 → 다른 버전도 bubble/9 레코드 참고해서 만들도록". The form told as 맥시멀 믹스's soft-touch silicone tells it (`mix.ts`: "the matte ones show their form only through shading … one broad dull sheen, no hotspot"): the room's even light turned towards the key and reaching deep, falling off towards the outline, a little light wrapped past the terminator in the picture's own deeper colour, one broad dull sheen (the room at 0.72); each body turned its own way as under 개선 | [whole](../light-3-soft-touch.jpg), [close](../light-3-soft-touch-close.png) |

Seen by the lead in those stills, one raft, seconds apart: under 현재 no lamp is on any body and the bodies still have a light and a dark side; under 이전 the studio's lamps are on every body as white patches and lines; under 개선 the bodies are the glossiest and roundest of the three, the highlights sit at different places from body to body, and lamps still show, softer (this is the form the artist rejected); under the mirror that replaced it there is no lamp anywhere, a large body reads as a dome with its picture whole at the middle and gathered at a dark rim, and small bodies as dark liquid with streaks of their picture; under 입체 there is no lamp and each body has a lit and a dark side that differs from its neighbour's, with creases where lobes meet. What the record says of these, read after the first three were built ([the lineage](../../../../../../docs/lineage.md#what-recurs-read-this-first)): the same highlight on every body was rejected in bubble/2 and bubble/3, objects that mirror only the room in bubble/5 ("너무 싼티남"), and the cure each time was a room past legibility, each body turned its own way, and bodies mirroring one another — which is what 개선 does and what simulation/3 had taken out of this material. **None was judged by the artist.** Not established: whether 개선 is what "simulation/2식" and "탱글탱글" meant; its cost (twelve more fetches a pixel; not measured); neighbours mirrored in a body were not picked out in a still; the motion.

The mirror's first build took the picture for a ceiling and sent every ray below the horizon to the black ground: nine tenths of the raft was black ([capture](../rejected-mirror-ceiling-black.jpg)); seen by the lead and rebuilt before it was shown. It also went to the running server with a stray backtick in a shader comment and broke the build for a minute ("이딴 에러 내지 말라고했지"): a shader file is now written in the scratchpad, parsed there, and replaced whole.

One more step undone on the way: the three were first made as 연출 chips. A 연출 writes a whole look, so choosing one put the ground and the room back to the family's own (white): [capture](../rejected-look-chips-white-ground.jpg). Seen by the lead before the artist; made the material's own row instead.

## 그림 보정 (2026-12-06)

Asked: "이미지 텍스쳐 현재 얹고 있는데 - 더 환하게 한다던가, 색 보정을 한다던가, 더 밝게 한다던가 - 이런 류의 조절이 필요한 파라미터셋을 하나 만들어보도록".

Six sliders at the head of 비주얼 → 2D 이미지, each named "그림 · …", applied to the picture as it is read and before any light (`mediaGrade` in `render/materials/media.ts`), so they work the same under all four 빛. At their opening values the picture is exactly as before.

| Slider | Key | Range, opening | What it does |
| --- | --- | --- | --- |
| 그림 · 밝기 (노출) | `mediaExposure` | −2 … 2, 0 | stops brighter or darker, in light |
| 그림 · 환하게 | `mediaLift` | 0 … 1.5, 0 | raises the dark and middle tones; white stays |
| 그림 · 대비 | `mediaContrast` | 0.4 … 2, 1 | about the middle grey |
| 그림 · 채도 | `mediaSaturation` | 0 … 2, 1 | 0 grey |
| 그림 · 색온도 | `mediaWarmth` | −1 … 1, 0 | red up and blue down, or the reverse |
| 그림 · 색상 돌림 | `mediaHue` | −0.5 … 0.5, 0 | the hues turned round the colour circle |

Checked: typecheck, the route's tests, and the route opening in the browser without an error. **Not checked: the sliders moved in the browser** (the automation tab closed twice). Not judged by the artist.

## 브랜드 색 and 얼굴 사진 색 removed (2026-12-06)

Asked: "브랜드 색 0.00 / 얼굴 사진 색 0.0 이거 두개는 0 항상 유지 관련 코드 제거."

Removed, since at 0 none of it showed: the two sliders and their keys; the logos' brand tint (`objects/shapes/brands.ts`, and that half of `objects/pass/tint.ts`, which now carries 전파's strain alone); the faces' photograph as a colour — its bake (`headAlbedo`), its four texture arrays, its mip chains and tier slices, the shader's samplers and paint functions, and the two instance floats that addressed it (left in the layout, unused). The object pass now binds seven texture arrays (units 8–14), not eleven.

Measured: the textures the pools hold for 303 layers were 145.0 MiB and are 129.4 MiB (`tierBytes` × `poolsFor`, the pools themselves unchanged: 303 / 128 / 40 / 24). Frame time was not measured. Tests 99 → 97 (the two that tested the removed colour).

Left as they are: each mark's `hex` and the catalogue layers' `paint` in the kinds' data, which nothing reads now. A face is still baked from its photograph's luminance, matte and depth.

The shader had kept a branch that was never taken because removing it moved 0.03% of 맥시멀 믹스's pixels by up to 21/255 (2026-11-18); it went with the rest, so 맥시멀 믹스 may differ from simulation/3 by that much. Not pixel-compared.

## The pictures are not seen (2026-12-06): what it is, before anything is built

The artist: "지금 보면 문제 - 이미지가 전혀 안보임... 원하는 의도 - 이미지 여러 군집 area 가 있고 (특히 이제 인터랙션 해서 같은 종류 버블 증식 쭉 시킨 이후에) 그래서 전체 보면 콜라주적인 구성, 이미지들이 오버레이 되어있고 겹치고 생성 쇠 되는 것 - 이게 보여야하는데 - 지금 문제는 이미지 자체가 잘 안보임 … 밝기/색상돌림 이런거의 문제가 아니다." Then: "컴포지션과, 계산법과, 이미지의 분포도와, 텍스쳐 처리 방식의 문제이다".

Looked at in the browser, the opening about forty seconds in (1382 × 759 CSS px, 300 pages, 지치기 50, 처음 유행 6, 버블 면적 0.8, 빛 이전):

- [As it is shown](../visibility/opening-as-shown.jpg): grey chrome bodies; no picture can be named.
- [The same raft seconds later with 광택 0, 덩어리의 명암 0, 렌즈 0, 숨 0](../visibility/same-raft-picture-alone.jpg): the pictures are there and can be named (a cat's eye, fur, a face, a red garment), each as one enlarged, soft fragment in one large body.
- With 렌즈 0.4 alone put back (not saved): the fragments are swirled past naming again, before any gloss or shading.

Read from `window.goldfishTrackSummary(15)` in that state: `topTenth` 0.855 (the largest thirty bubbles hold 86% of the raft's area), `widest` 17.3 (largest radius over the median), `kinds` 5 (five faces, so five pictures, on the whole screen).

What that is, by the artist's four headings:

1. **Composition.** Five or six bodies fill the raft and some 270 are specks round its rim. A speck's picture is 10–20 px wide. The large bodies are whatever object they are — a spinner, a spiral, a ring — so the picture is seen through thin strokes with black between.
2. **Where a picture lies (the calculation).** A picture is fitted to its group's reach (`loop/media.ts`), and a large bubble with no like bubble near is its own group: one 256-px tile, of which 그림 크기 1.3 shows the middle three quarters, over a body 400–600 px wide. So a body shows a cheek or a patch of fur at two to three times the tile's size, never a picture. And every pixel shows one picture (two only inside 녹는 폭 at a border): bodies partition the screen; nothing lies over anything, so there is no overlay to see.
3. **Distribution.** Five pictures of 142, one or two of them over most of the area; the rest too small to read.
4. **Texture.** 렌즈 moves where the picture is read by slope × 0.4 × the body's radius, so the larger the body the further its picture is thrown (over 100 px on these). 덩어리의 명암 0.6 multiplies it by the room's light and 광택 0.7 lays the room, nearly sharp, over it by Fresnel. Each was tuned on bodies a tenth this size.

Nothing built. Put to the artist: larger bodies repeat the picture instead of enlarging it (note 1128 p.8: repetition); the bend and the gloss bounded in screen pixels, not by a body's radius; pictures as sheets that overlap, a body showing the sheet of its trend; sharper tiles for the pictures in use. Each as an option beside what is there.

### What the artist chose of that, and what was built (2026-12-06)

Of the overlapping sheets: "이거 뭔소리야?" — not built. Of the repetition: "이건 옵션으로 지금 버젼, 이 버젼 왔다갔다 할 수 있도록. 지금 버젼이라 하더라도 그림 크기 0.85 셋업." Of the bend and gloss by screen pixels: "이것도 옵션으로. 너를 못믿겠어." Then "아직 고치지말고 계획만", the plan, and "ㅇㅋ".

Built in `render/materials/media.ts` (names in `media/layout.ts`), both options opening on what was there:

- **그림 크기 0.85** (was 1.3), under either option.
- **큰 몸의 그림**: `현재 · 확대` (opening) / `반복`. Under 반복 a picture that would be wider than `반복 · 그림 한 장의 너비` (220 px, 80–600) is laid again and again at that width from where it lies (`mediaLaid`); a smaller one is as before. Towards a copy's edge it goes wholly out of focus, where it and the next copy are the same colour, and the edges wander slowly, so there is no line between copies. The zone's picture (구역) is laid the same way.
- **굴곡 · 명암 기준**: `현재 · 몸 크기` (opening) / `화면 픽셀`. Under 화면 픽셀 a body with a radius over `화면 픽셀 기준` (60 px, 20–300) bends its picture no further than a body of that radius, and takes less of 덩어리의 명암 (by the square root of the ratio, never under 0.6 of it); 광택 is as it was.

The first build of these, seen and changed before it was shown: [repeat with the bend by the body's size](../visibility/repeat-body-size.jpg) (the copies can be told, still swirled); [both on, first](../visibility/repeat-screen-pixels-first.jpg) — the picture reads at once, but the copies had straight grey gutters a seventh of a copy wide, a contact sheet, and the bodies were flat (the shading down to a third and the gloss to two thirds on a large body: the artist had rejected flat on 2026-12-05, "완전히 2차원 이미지가 되었고"). So the gutters were narrowed and made to wander, the gloss left whole and the shading kept at 0.6 or more.

As it is now, one tab, about a minute apart (the raft is not the same in each: it had moved on):

- [반복 and 화면 픽셀](../visibility/repeat-screen-pixels.jpg): a man with a guitar, a cat and a kiss can each be named, several times over, with the bodies' gloss and relief on them.
- [현재 · 확대 and 현재 · 몸 크기, 그림 크기 0.85](../visibility/current-after.jpg): one face can be made out, bent; the largest body is grey.
- [현재, on opening](../visibility/scale-085-current.jpg).

Cost, `?measure`, the same tab, both on against both off: GPU 14.8 against 14.6 ms (one pair; two earlier readings 14.2 and 14.5 on, 14.9 off). No difference found.

Not established: the motion (stills only — how copies slide as a group gains a bubble, how the wandering edges read); the two options apart from each other on the same raft; the other three 빛; a stroke. **Not judged by the artist.** What it does not touch: five pictures on the screen and one or two holding most of it (the rules); bodies that are thin strokes; nothing overlaps.

### 반복 rejected and removed (2026-12-06)

The artist, seeing it: **"반복은 최악이다. 빼라. 시발 이딴 옵션을 추천한다고?"** Removed whole the same day: the chips, the width slider, `mediaLaid`; a picture is fitted to where it lies and enlarged, as before. Its captures stay above. 그림 크기 0.85 and 굴곡 · 명암 기준 stay; of the latter the artist asked what exactly it changes, and has not judged it.

For the next agent: the lead recommended this first, from the note's word "repetition" and from a still in which a picture could be named. A picture that can be named is not what was asked for; a grid of copies of one photograph is a contact sheet, not a collage of pictures lying over one another. Do not offer tiling again.

### The lead had the aim wrong (2026-12-06)

The lead had listed "five pictures on the screen, one or two holding most of it" as a fault left over. The artist: **"이건 원하는거야."** "도대체가 목적을 제대로 못잡아?" "너 이 경험이 뭔지 알고 있긴 해?"

It is in the record the lead had read: 3.md, the artist's own text — not everything at once at random but "각 시간마다 dominate 하는 거대 서사"; note 1128 p.15 — the screen should make trend, short memory and following felt. A few pictures, one or two of them holding the raft and then giving way, **is the work**. Items 1 and 3 of the diagnosis above (composition, distribution) are therefore not faults, and 반복 answered the wrong question (can a photograph be named) instead of the artist's (is the picture that holds the raft seen as it takes it, lies over the others and goes).

What the captures do show against that aim, and nothing more: the picture that holds most of the raft is never seen as one picture. Each large body of that trend is its own group and has its own enlarged copy, so the dominant picture appears as several unrelated fragments. Not acted on.

### 굴곡 · 명암 기준 removed; a stroke's picture at random (2026-12-06)

- **굴곡 · 명암 기준**, the artist having tried it: "시발 바꿔라. 존나 바뀐게 아예 없자나 시발. 현재 하나만 두고 이딴 병신같은 코드좀 짜지 말라고". Removed whole (the chips, the slider, the three lines of the shader). The lead had only ever seen it together with 반복 and had not looked at it alone; alone it changes nothing that is seen. Of both options nothing is left but 그림 크기 0.85.
- **A stroke's picture.** The artist: "왜 새로 내가 마우스 통해서 … 새 버블 크리에잇 하면 - 항상 같은 이미지만 나온거야? 제발 제대로 랜덤하게 새로 이미지 나타나야지." A stroke's face was `10000 + its number × 7.31` (`rules/bubbles.ts` `begin`), so the first stroke after every opening had the same face, the second the same second one, and so on: the same pictures in the same order every visit. It is now drawn from `Math.random` (the headless study passes its own seeded generator, the tests theirs); the search for an object not on the screen is as before. Checked: typecheck, the route's tests with one added for this. **Not seen by eye**: three strokes were drawn in the browser, but they had been taken into the raft before their pictures could be compared.
- **Found on the way, not changed:** the pictures' texture mirrors past its edges (`media-tiles.ts`, `MIRRORED_REPEAT`, from simulation/3). At 그림 크기 1.3 a body never read past the edge; at 0.85 the picture is smaller than what it is fitted to, so its mirror image shows round it — the largest body in the capture taken for this was a kaleidoscope of one picture. The lead put this to the artist as the rejected repetition come back, with two ways out. **The artist: "지랄한다. 왜 쓸데없는데에 나대?"; "오히려 0.85 정도여서 좋구먼 그 반복이랑 이 반복이랑 같냐?"** They are not the same: 반복 was a grid of whole copies; this is one picture running on past its edge into its mirror image, and at 0.85 it is liked. **그림 크기 0.85 with the mirrored edge is kept as it is.**
