# simulation/4 · Performance

A record: dated entries in the order they happened, with the artist's words; nothing here is rewritten when a later entry changes it. What the route is now: [simulation/4](../../4.md). The other records: [the log's index](./README.md).

## Performance

Asked for twice (4); **not solved**. What was measured, `?measure` (`window.bubbleLaps`), in the lead's automation window, 1454 × 687 CSS px, preset A1, on the artist's laptop while it charged at 8 W, other tabs and the lead's own node runs going: **each row is to be read against its neighbour only.**

| | GPU, ms a frame |
| --- | --- |
| canvas 2908 × 1374 (ratio 2), 무정형, 계속 변함 0.9, 지치기 50, 40 s after opening | 53.4, 52.4 (two loads), 15 frames a second |
| the same tab, 세트 → 기존 세트 (계속 변함 0), 18 s later | 36.5 |
| back to 무정형, 18 s later | 49.4 |
| ratio 2, 지치기 15 (many mid-sized bodies), 계속 변함 0 / 0.89, 20 s each | 16.4 / 17.4 |
| canvas 2181 × 1031 (ratio 1.5, the new cap), 무정형, 지치기 50, 48 s after opening | 37.8 — but `fishGpu` read 37.3 in the same sample (5.1–5.4 in the others), so the GPU was shared with something else then |

The frame's own CPU parts sum to about 5 ms (web 0.7–0.8, arrange 2.3, fish 1.1–1.2, foamCpu 0.7, emit 0.4): the frame is the GPU's.

- **Done:** the canvas is 1.5 device px a CSS px at most (was 2; `?ratio=2`): 44% fewer pixels. Its effect was not measured cleanly (last row).
- **Found, not fixed:** 무정형 with 계속 변함 costs about 13 ms a frame more than 기존 세트 at ratio 2 in the one comparison made. Every body is melting all the time, and a melting body's shading reads the fields sixteen more times a pixel for its slopes (`objects/pass/shader.ts`, noted there on 2026-11-18); the drops are also fuller than the signs, so more pixels are bodies. 계속 변함 0 takes that away and the shapes then change only as simulation/3's do.
- **Found, not explained:** the same route read 16–17 ms with 지치기 15 and 49–53 ms with 50. The discs' total area is the same; why a few very large bodies cost three times as much was not found.
- **Not looked at:** whether the canvas steps down by itself here — `pace` waits for the bakes to be idle, and with 계속 변함 kinds trade the pools' slots without end; the opening minute; anything on a quiet machine.

### Windows: the page does not open (2026-12-09)

The artist: "simulation/4 윈도우 환경에서 안돌아가고 랙 걸림 - 맥에서는 문제 없음"; then, of the lead's wish to measure on the Windows machine first: "페이지 자체가 윈도우에서 안열리고 … 브라우저 자체가 렉걸리는데 메저하기는 멀 메저해". No Windows machine was at hand; what follows is from the code.

- *What the opening did:* two fragment shaders of 107,445 and 104,977 characters (every material in each, chosen by the `material` uniform) compiled at once, the page waiting for each. A Windows browser compiles WebGL through Direct3D, in the GPU process every tab shares; long compiles of large shaders there are reported widely. That the stall is this is a reading, not a measurement.
- *Put in:* one program a material (`render/materials/specialise.ts`): the same source with `shadeMaterial` calling the one material and every function no longer reached taken out; compiled the first time a frame draws in that material (`render/resources/programs.ts`, `objects/pass/draws.ts`). The opening (2D 이미지, no plain bubbles) now compiles one shader of 54,688 characters; the spheres' is compiled only when spheres are drawn. The functions left are untouched, so the pixels are the whole shader's for that material.
- *Its cost:* the first change to another 재질 compiles that material's shader then.
- *Checked on the Mac (Brave):* the opening draws; each of the nine 재질 chosen in turn, no error. Typecheck, the route's 95 tests. *Not checked:* any Windows machine; the spheres' programs for materials other than those a plain bubble happened to be drawn in.
- *The artist, the same day, on Windows:* "여전히 … 초기 로딩이 느려서 아무것도 안보인채로 있음 - 그러나 좋은것은 저번처럼 렉이 걸려서 아예 안움직이는건 아니고 한 10초 기다리면 나오긴 함". Then put in: of main()'s two ways through (the coat's, a material's) a program is compiled without the one its `material` never takes (`specialise`'s `branches`); the 2D 이미지 object shader is 51,774 characters, about 25,000 of them code. Seen on the Mac: the opening, the nine 재질 in turn, no error. What the ten seconds are was not found (no Windows machine).
- *The opening's compile off the page's thread* (the artist: "2번은 … 우선 해보되 무조건 … 화면 비주얼 퀄리티가 동일하다는걸 ensure"): until one whole frame has been drawn a program still compiling is not waited for and its pass draws nothing (`render/gl.ts` `compileLater`, `render/foam.ts` `take`); after that a program not yet compiled holds the frame, as before, so no frame is drawn with a part missing. The spheres' program starts compiling at the first frame.
- *Compared, `?replay`, 2205 × 1379, frame 151:* the whole shader against the one-material shader: 2,107 of 3,040,695 pixels differ, 2,094 of them by 1/255, the most 6/255 (one pixel). The two are not the same to the bit. The compile change was not compared this way (the window's size changed between the captures); under `?replay` it compiles and waits as before.
- *Tried and taken out the same hour: only the chosen sets' pictures uploaded.* The pictures came out black on the live page for some minutes. The artist: "내가 과하게 over engineering 하다가 원래 기능 제거하고 거세하는거 하지 말라했찌? 도대체 뭐하는짓이야?" The loader is the one it was.
- *Found by that; fixed the same day (below):* a bubble's picture is written to the data layer as one byte (`loop/media.ts` `data[at] = now[page]`), and there are 472 pictures. A layer from 256 on is read as that layer less 256: with v4 chosen (layers 327–471) what is shown is layers 71–215 — v1's kisses and politicians and v2's first sets. v3 and most of v2 likewise. So since the sets passed 256 pictures (2026-12-07) the versions above v1 have not been the pictures on the screen; the lead's account of 2026-12-08 ("the same few pictures at every opening") had the cause wrong.
- *Found and left:* all 472 pictures go to the GPU whatever version is chosen (about 167 MB with the fields' 150 MB beside it); the pictures are uploaded through a 2D canvas and their mipmaps built in one call; the raft's canvas does not ask for the high-performance GPU (the goldfish's does); `pace` judges nothing in the first 30 s.
