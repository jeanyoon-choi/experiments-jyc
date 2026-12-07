# History removed from code comments (render/, looks/, presets/ of simulation/4)

Each entry: the file, then the passage as it stood before removal.

## render/foam.ts
- `// Rank as a raft of coated spheres (bubble/8: or of any material in render/materials).`
- `// … to the side (bubble/2: the horizon crosses them).`

## render/shading.ts
- `// … the coat (bubble/7: coloured metal or lacquer under a clear coat) or a material (materials/, bubble/8), …`

## render/materials/surface.ts (types now in render/materials/types.ts)
- Header: `// 재질 (bubble/8, user 2026-11-03): every material other than bubble/7's coat is one entry here — 젤 · 세럼, 석고, 석고 v2, 유리, 맥시멀 믹스 … (액체 until 2026-11-11) — … The coat (material 0) stays in the passes, as bubble/7 drew it.`
- `MaterialEntry` doc: `its 연출 (each given over bubble/7's studio)`
- `ownColour` doc: `섞음 then leaves the look as it is and mixes that colour's hue (user, 2026-11-13), instead of turning the coat on.`

## looks/base.ts
```
/** What every 연출 starts from: bubble/2's look (갤러리) with 기본값 3's raft. */
```
```
/** 크롬 (bare polished chrome at a slant, the studio mirrored nearly unblurred): bubble/6's opening look (user, 2026-10-25; again 2026-10-27). */
```
```
/** 갤러리 · 거칠기 1: bubble/6 opened on it briefly (user, 2026-10-27), then on 크롬 again. */
```
```
/** 우유 수조 (crimson metal in the studio room, seen from straight above): bubble/5's opening look (user, 2026-10-25). */
```
```
/** A material's look over bubble/7's studio (크롬's ground, room, light and view): the material, its defaults, the look's own. */
```

## looks/controls.ts
```
 // max 1.2 (user, 2026-11-07; was 0.6)
```

## looks/looks.ts
```
 * (the raft's area and flow stay unless a look sets them). The liquid films first (bubble/8 opens on 비눗막),
 * then the coats: bubble/2's, which bubble/4 opened on; bubble/5 opens on 우유 수조, bubble/6 and /7 on 크롬.
 * Its families (user, 2026-11-03): the materials (render/materials: 액체, 젤 · 세럼, 석고, 유리, 맥시멀 믹스), then bubble/2–7's coats.
```
```
  // Each material's 연출, bubble/7's studio unchanged under them.
```
```
  // bubble/2: magenta steel in a photographed loft, seen from the side, each lobe turned its own way.
```
```
  // surroundings at all, only the light's soft gradient over the coat (user, 2026-10-22).
```
```
  // The same with every sphere and object its own coat (섞음; user, 2026-11-07).
```
```
  // bubble/2's look with the blue coat, as in the first lifecycle recording (bubble-4-lifecycle.gif): the
  // goldfish's own colours, the blue they take on and their grey all read against it (user, 2026-10-22).
```
```
  // Saved by the user with JSON 내려받기 (bubble-3-2026-10-22T06-00-47-849Z.json): blue coat under violet light,
  // roughness 1,
```
```
  // 크롬 with every sphere and object its own coat (섞음; user, 2026-11-07).
```
```
/** What switching 재질 opens on: each material family its first look; 쿤스 bubble/7's opening (크롬). */
```

## presets/model.ts
```
 (a slider moved since, and the material stayed: user,
 * 2026-11-18), so
```

## render/look.ts
```
/** 0 the coat (bubble/7, drawn by the passes); otherwise a material's id (render/materials). */
```
```
/** bubble/2's look (its magenta steel in a photographed loft, seen from the side), in these parameters. */
```
```
  // The coat, as bubble/7; every material's uniforms at their own defaults.
```

## render/neighbours.test.ts
```
// The spheres' neighbour lists, pinned on what foam.ts's sweep gave before it moved here (2026-11-18).
```

## render/programs/present.ts
```
맞닿은 틈, between bodies (user, 2026-11-17): where
```

## presets/families.ts
```
 * The presets, as the one list the interface steps through (user, 2026-11-18): a family
```
```
   * A, 파생 (user, 2026-11-24; 움직임 A1–A4 from 2026-11-13, 섞음 색 C1 · C2 for a day): one line of descent, each member
```
```
   *   A2 시계 출렁 — A1 on the clock that never quite sets (bubble/9b's);
```
```
   * after it gets the look back. Everything that is code and not a value (흐름 버블, 물듦, how a retarget carries its
   * melt …) is bubble/9's in all of them. bubble/8's values (시계 굳음, the first A1) were taken out on 2026-11-24;
   * its morph style stays in 오브제 (objects/morph/liquid.ts).
```
```
    // 라프트 → 이웃 반사 and 버블 면적 (the visual panel's), and the ground's colour (배경): black (user, 2026-11-23),
    // so bubble/9 opens on black. The values of the look a member holds.
```
```
  // A1 and A2 since 2026-11-18 (user): the bubbles' sizes as far apart as 크게 쏠림's (its 순위 쏠림), a larger raft
  // (버블 면적 1, was 0.8; simulation/4: 0.8 again) and the objects turned the way they move. MOVEMENT itself stays the opening these were,
  // since the LSD family below is written as its difference from it.
```
```
  // The user's own setup (exported 2026-11-17, bubble-9-2026-11-17T07-27-27-078Z.json), every value in which it
```
```
  // A member in other colours: states the user saved on 2026-11-22 and 23, in 맥시멀 믹스 as the opening is — what
```
```
under the night city, 버블 면적 1, on black. (bubble-9-2026-11-23T06-57-06-789Z.json)
```
```
under the loft at 1, 이웃 반사 1, on white as saved. Two files of the same
    // values. (bubble-9-2026-11-22T11-21-48-632Z.json, …T11-30-30-931Z.json)
```
```
   * B1–B4, LSD (user, 2026-11-18; first 실험 E1–E4): states the user saved on 2026-11-17 and liked, to look through and
   * choose among; none is an opening. Each is the values in which its export differs from bubble/9's opening — the
```
```
   * under way are bubbles (이동 중 0; user, 2026-11-18: not the opening's hearts — only the last export had it so). Six
   * were tried: the first was A4's values exactly, and the third (LSD pushed furthest over a black coat) was not to
   * the user's taste; both were taken out the same day and the rest renumbered.
```
```
맥시멀's palette, on black (배경 검정: user, 2026-11-23; it was white). (bubble-9-2026-11-17T07-30-47-471Z.json)
```
```
the rank more concentrated still, on black (user, 2026-11-23). (bubble-9-2026-11-17T07-42-36-139Z.json)
```
```
    // B2 under a blue light on a green ground. (bubble-9-2026-11-17T07-48-29-402Z.json)
```
```
    // B2 under a red light on a pale yellow ground. (bubble-9-2026-11-17T07-53-30-035Z.json)
```

## render/materials/coats.ts
```
// Colours by HSL (user, 2026-11-06: "그냥 hsl 로"): no hand-picked palettes.
//   hsl / hslOf — the panels' chips and picker (a material's chips were once hueWheel here: the wheel's 12 hues at
//              one saturation and lightness; removed unused, 2026-11-18).
```
```
 * (user, 2026-11-13: the sliders move the whole mix and keep it mixed): every coat
```

## render/materials/hmr.ts
```
// 메시 복원 (bubble/9, user 2026-11-11: "네이버 랩스 실험과 같은 재질 … 알록달록 하게"): the look of the recovered
```
```
// Sources, each read in its repository's own visualisation code (2026-11-11/12):
```
```
// Fifteen groups' renderers were surveyed (components/screen/bubble/docs/9.md); six more became 연출 (Berkeley clay,
// tri-colour lights, normal map, depth, parts, wireframe) and were removed again (user, 2026-11-12: keep only
// 포스터 유광 of the new ones).
```
```
    // render.py as it is, over bubble/7's white ground.
```

## render/materials/media-tiles.ts
```
// once, when the last has come (they were rebuilt every 24 arrivals at first: six passes over all 145 layers during
// the opening, while the objects are being baked — measured 2026-12-04, simulation/docs/3.md); until then the
```

## render/materials/media.ts
```
// 2D 이미지 (simulation/3; artist's note 1128 p.7 and p.17: "Bubbles can be much more pop-like: image texture? 2D
// texture, not 3D"; "… + camouflage (gradient-smoothing): GLSL"). The tries and what the artist said of each are in
// simulation/docs/3.md. This is the fifth's rendering, which the artist chose to keep over the sixth's flat one
// (2026-12-04: "이미지의 렌더링 방식과 필링이 이전이 더 나았다"), with the sixth's 놓는 방식.
```
```
같은 유행 무리에 한 장 (artist: "같은 부분
//     가리키는 버블들은 재질이 gigantic하게 inter-bubble로"): bubbles near one another that hold the same picture
//     are pieces of one copy of it, as large as the group (loop/media.ts, with the two ways tried before it).
```
```
//   - nothing changes at a line (artist: "경계간 blurry (GLSL 액체적 처리) 및 각 버블 이미지 바뀔 때 animation도 그런
//     blurry 처리"): where
```
```
(2 is not used: it was a mirror, removed.)
```
```
// Why these three, what was tried before them and what the artist said of each: simulation/docs/4.md.
```
```
  // 같은 유행 무리에 한 장 as it opens (simulation/3: 0, 버블마다 한 장).
```

## render/materials/media/layout.ts
```
/** 빛 (simulation/4, user 2026-12-05): the light on the pictures
```

## render/materials/print-paint.ts
```
// Second pass (user, 2026-11-12, on the first: "전혀 hyperreal 하지 않은 ai 가 대충 만든 텍스쳐"): the first sheets were
// 512 px drawings — blobs for photographs, cartoon bursts, a few lines of type. What changed: real photographs,
// screened as a press screens them; type at a page's real density and hierarchy, squeezed and justified as set
// type is; the page's own furniture (folios, rules, datelines, bar codes, fine print, tear-off tabs); and each
// kind on its own stock through its own press. A sheet is a crop of a page, not a whole page shrunk.
//
// To dig further (user, 2026-11-11: a more hyper-real 싼마이 print later): add a painter to a kind's list in
// SHEETS, or draw a scan there with `photograph`; nothing else changes.
```

## render/materials/print.ts
```
// 인쇄물 (bubble/9, user 2026-11-11: "한국적인 신문지 매거진 등 텍스쳐로 한번 입혀보는 거 — 나중에 조금 더 hyperreal
// 싼마이 텍스쳐 느낌으로 보다 파거니까 그거 염두하고"): every object
```
```
// 방향 (user, 2026-11-12): the same three kinds
```
```
    // Everything at once, torn and pasted, over bubble/7's white ground.
```

## render/materials/index.ts
```
// and everything the panels read from them. bubble/9: 콘크리트 dropped (user, 2026-11-05: too close to 석고; bubble/8 keeps it).
// simulation/3 (2026-12-04): 2D 이미지 (media.ts, media-tiles.ts) after them, last so its GLSL follows print.ts's sampler.
// 2026-11-11 (user): 메시 복원 (hmr.ts), 인쇄물 (print.ts, print-sheets.ts) and 도파민 (acid.ts) added after the others.
```
```
// 액체 is no longer offered (user, 2026-11-11): it is out of MATERIALS, so the panels, 연출 and shadeMaterial no longer
// reach it, and its GLSL (2026-11-18) and its uniforms' defaults are gone; bubble/8 still has them.
```

## render/materials/plaster-glsl.ts
```
// 석고 (user, 2026-11-03): a third material beside the liquid and Koons's coats —
```

## render/materials/plaster.ts
```
// 석고 (bubble/8): the plaster cast (render/plaster.ts). Kept as the user's first 석고 (user, 2026-11-03).
```

## render/materials/acid.ts
```
// LSD (bubble/9, user 2026-11-11: "lsd-like texture, 도파민, 마약 같은 느낌이 나는 material").
//
// Two passes were rejected and removed whole:
//   1. a rainbow phase flowing in warped bands (user, 2026-11-12: "그냥 알록달록 한 그라디언트");
//   2. Klüver's form constants drawn on the objects — log-polar funnels, lattices, spirals, eyes in black outline
//      (user, 2026-11-12: "더 cheesy 하고 더 kitschy … explicit pattern 이면 절대 안되는거"). Rule kept: no motif,
//      no pattern, no palette drawn on the surface. An explicit sign of "psychedelia" is kitsch here.
//
// Third pass: nothing is drawn. The object stays one clean, wet, coloured mirror — and what changes is how it is
```
```
// Stronger (user, 2026-11-12: "방향 나쁘지 않은데, 더 과감하게 … 더 약빤 배리에이션들"; LSD · 진하게 kept as it was): the
// same four effects past where they are polite, and three more that still draw nothing —
```
```
    // A coloured mirror that breathes, over bubble/7's white ground.
```
```
    // Stronger, each past where 진하게 stops (user, 2026-11-12).
```

## render/materials/glass.ts
```
// 유리 (bubble/8, user 2026-11-03: "유리도 하나 추가해라"; the stub "전혀 유리 같아 보이지 않음"): solid glass
// objects on bubble/7's white studio ground, as glass is photographed on white.
// bubble/9 (user, 2026-11-05: "유리 전혀 유리같지가 않음. 제대로 유리같게끔 재스타일링"; "색 지정이 안됨 … 색 좀 제대로
// 넣을 수 있도록"): bubble/8's glass read as white plastic or grey silicone (a dead-white middle at the ground's own
// white, a wide flat black outline, no colour unless 색 유리 was chosen). Restyled; the coat (the 유리 색 chips and
// picker, 섞음 per object, a logo's brand) is now the glass's own colour in every look.
```
```
    // 유리 with every object its own colour (섞음; user, 2026-11-07), first: choosing 유리 opens on it.
```

## render/materials/mix.ts
```
// 맥시멀 믹스 (bubble/8, user 2026-11-03: "이런 류의 재질도 있어야함. 이것도 재질로 추가하셈." with a screenshot of a
// maximalist 3D tangle on black): every object
```
```
// References looked at (2026-11-03; each viewed, the image searches as the sets of authored photos they returned):
```
```
    // bubble/7's white studio, unchanged: the mix lit by its key and mirroring its room.
```

## render/materials/serum.ts
```
// 젤 · 세럼 (bubble/8, user 2026-11-03): one coloured liquid
```
```
the body would stay the look's blue (user, 2026-11-05: "젤/세럼 색 선택이 안 먹음").
```

## render/materials/stone.ts
```
// 석고 v2 (bubble/8, user 2026-11-03): "석고 v2 하나 만들어서 조금 더 hyperrealistic 한 재질" — v1
// (render/plaster.ts) read "너무 일반 3d graphic 같음", and its marble "전혀 로댕같지 않음". One shader, two stones,
// drawn from photographs looked at side by side (2026-11-03), not from an idea of either.
```
```
  // Over bubble/7's studio: a large, soft key
```
