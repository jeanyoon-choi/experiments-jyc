# History removed from code comments (simulation/4 UI refactor)

Each passage is as it stood in the code, with the file it came from.

## ui/controls.tsx
- `// The pieces every option panel is built from (road-signs/direction/4's control). A leaf: nothing of the experiment but its CSS.`
- `// Folders (user, 2026-11-05): each panel's most-used settings stay open; the rest fold away under a rule, as 오브제's 세부 did first. Whether a fold is open is remembered per viewer; its content is made only while open.`
- `// Open by default (user, 2026-11-05: what was open before the folds stays open); only 세부 folds start closed.` (above `Section`)

## panels/panel-triggers.tsx
- `/** The round buttons that open one panel at a time (생애주기 lives in 금붕어's since 2026-11-05). */`

## panels/preset-switch.tsx
- `// [ and ], and ← and → (user, 2026-11-18): the preset before and after, from anywhere but a field being typed in. The arrows stay a slider's own only while it was reached by the keyboard (Tab): one last dragged with the pointer keeps the focus without showing it, and the arrows then moved it and no preset (user: "안되는데").`

## panels/mode-control.tsx
- `// bubble/7's modes, at the bottom left (user, 2026-10-27): 군집 (the raft, as bubble/6), 전파 (the raft, strains of colour and object spreading through it) and 랩 (one object at a time, to tune the liquid morph and the material). Each mode's own settings fold out above the switch (mode-panels.tsx), the less used folded again (2026-11-05); between them and the switch, the presets (preset-switch.tsx).`

## panels/hidden-ui.ts
- `// X hides every control on the screen (the mode switch, the panels and their triggers) and X again brings them back (user, 2026-11-07), for a clean view of the raft.`

## panels/visual-panel.tsx
- `The coat by HSL (user, 2026-11-06: no named palettes): H, S and L sliders, and 섞음 …` (above `HslCoat`)
- `섞음 (user, 2026-11-13: "블루 젤의 느낌 그대로에 hue 만 섞는"): turning it on keeps the look and mixes only the hue.` (above `HslCoat`)
- `/** 비주얼 (folders, user 2026-11-05): 재질, 연출 and 환경 open; the colours and each group of sliders folded. */`
- `{/* 재질 first (user, 2026-11-03): 액체 or 쿤스. Everything below is that material's: its 연출, its colour, its sliders; switching opens the material on its first 연출. */}`

## panels/kind-chips.tsx
- `// Choosing among hundreds of kinds (bubble/9's catalogue): … bubble/5–8's kinds stay as they were, one row of chips.`
- `/** bubble/5–8's groups, whose kinds the panels show as one row as before. */` (above `BASE_PANEL_GROUPS`)
- `/** The first chips: the bubble and bubble/5–8's kinds, as before. */`
- `/** One chip per kind: the first row as before, then each catalogue group folded, each subgroup folded in it. */`

## panels/mode-panels.tsx
- `/** The chips shown as before (the bubble, bubble/5–8's kinds); the catalogue's groups fold below them (KindChips). */` (above `FIRST_KINDS`)
- `{/* Any combination of the groups, as the pages' (user, 2026-11-03): 버블 clears them. */}` (전파's 유닛)

## panels/fish-panel.tsx
- `/** 생애주기 (its own panel until 2026-11-05). */`
- `금붕어's panel (folders, user 2026-11-05): how many and their colour open; …`

## panels/life-section.tsx
- `/** 생애주기, folded into the fish panel (user, 2026-11-05: 금붕어 and 수명 in one panel); its 켬 · 끔 shown while folded. */`
- `{/* 색 물듦 (user, 2026-11-07): off by default — a fish keeps its own colour until it dies; on, it takes on the bubbles' it watches. */}`

## panels/object-panel.tsx
- `오브제's panel (folders, user 2026-11-05): what the pages are shown as, open; …`
- `{/* 세트: every kind simulation/3 opens with, or the half that are one plump body (kinds/selection.ts). */}`
- `{/* 페이지, AND not OR (user, 2026-11-03): any combination of the groups, mixed; 버블 clears them, 모두 선택 takes every group, 3종 the three the pages open on. */}`
- `{/* Pressed again while every group is on, it clears them all (to 버블): one press, then the one or two to test (user, 2026-11-11). */}`
- `{/* 모핑, true or false (user, 2026-10-27): on, whatever is under way morphs at both ends of its link. */}`
- `{/* 기호의 파티 (bubble/9): a catalogue group's hundred kinds folded by subgroup, each with 모두 켬 / 모두 끔. */}`

## panels/sound-panel.tsx
- `/** 소리 (folders, user 2026-11-05): on or off, the version and the volume open; 소리결, then how the sounds pile, ring and break, folded. */`

## sound/scapes.ts
- `금속, on 군중's grammar rather than 유리's (user: "훨씬 낮게 … 군중과 같이 더 깊게 묵직하고 낮게 깔려야"): the chord's root and fifth only, in 군중's registers.`

## panels/mode-control.module.css
- `/* bubble/7's mode switch at the bottom left, its mode's settings folding out above it. */`

## bubble-three.module.css (now screen.module.css)
- `/* road-signs/direction/4's bottom-right option control, with six triggers. */`
- The file's name and the ids `bubble-three-summary`, `bubble-three-<panel>`, `bubble-seven-mode`, `bubble-nine-presets` came from the routes this one descends from (bubble/3, bubble/7, bubble/9).

## ui/folds.module.css
- `/* The panels' folders (user, 2026-11-05), drawn as 오브제's 세부: a rule, a bold summary, the browser's arrow. */`

## sound/ (left in the code: the task limited sound/ to duplicate code)
- The `(user, 2026-…)` attributions and quotes in sound/sound.ts, options.ts, synth.ts, use-touch-sound.ts, buffers.ts ("bubble/9 소리 v3:" console text) and voices/*.ts are unchanged.
