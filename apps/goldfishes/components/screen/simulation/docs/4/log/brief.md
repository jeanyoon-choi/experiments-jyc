# simulation/4 · The brief, and the first table of differences

A record: dated entries in the order they happened, with the artist's words; nothing here is rewritten when a later entry changes it. What the route is now: [simulation/4](../../4.md). The other records: [the log's index](./README.md).

## What the artist asked for (2026-12-05, in order)

1. "simulation/3 clone 해서 4 만들고, default on '같은 유행 무리에 한 장'"; before it, "bubble 수 default on 300".
2. "지금 어차피 이렇게 되면 버블 모양의 기존 ontology 가 필요가 없음 [테크 하이프, SNS, 테크 로고, 유명인 얼굴, 통화 기호, 정보의 포장 (UI), 앱 아이콘] … all I need is 비정형적인, 뉴런과도 같은 (그러나 explicitly 동일하거나 따라하면 절대로 안됨) 어떤 계속해서 변하는 형태 — 완벽한 원 형태의 버블은 아니고 버블과 같이 볼록한 상태를 유지하는 어떤 계속 해서 변하는 액체적인 오브제들의 지속적인 모핑 — 이면 되고, 더이상 그 자체의 모양이 기호, 아이콘과 같은 도상적인 모티프를 가지거나 중간에 홀이 있거나 도넛과 위상적으로 같은 등, 혹은 텍스트 따위가 되면 안됨. 이에 따라 /4 에서 모양을 잘 정의하고"
3. "/3 에서 시도했던 여러 이미지 오리는 방식 (텍스쳐와 물질성 위주로) 와 실패를 참고해서 — /4 에서 현재 이미지를 오리는 방식 … 우선 디폴트로 킵하고, 다른 방식이 있을지 옵션으로 제공해서 내가 실험할 수 있도록"
4. "퍼포먼스 최적화도 조금 더 (기능 유지하는 선에서) … 지금 배터리 충전 중인데도 배터리가 닳아서 이걸 개발할 방법이 없음"; later "여전히 퍼포먼스 비용 너무 많이 나옴".
5. "파라미터도 트위킹이 가능하면 — 시뮬레이션 로직 유지하면서 — 특정 버블이 too much 쏠리거나 너무 많은 버블들이 보이지 않도록 작은 상태를 avoid"
6. "처음 단계부터 텍스쳐를 — too much texture 할 필요 없음, 몇 개의 유행으로 시작하면 됨"
7. "설마 cheesy 한 heart, cloud 등 모양을 그대로 남겨둔거 아니겠지? 그리고 세트 자체를 … 이전 /3 과 같은 모양 셋 (기존 셋) 을 choice 했다가, 이 새로운 비정형 set 왔다갔다 할 수 있도록 제대로 파라미터 개발."
8. On the size change of 5: **"bubble 간 대소 너무 죽음 - 이전으로 다시 복구해버리자. 너무 죽어버림."** "아니면 적어도 그걸 조절할 수 있는 파라미터를 주던가"; "대소 차이 이런거 내가 조절하면서 테스팅할려면 정확히 뭘 조절해야하는지 등 제대로 알려주고".

9. "지치기 시작하는 크기 (평균 몫의 몇 배) 이거 우선 30으로 쓰고"; of 오리는 방식: **"젖은 몸, 돋보기 빼고 다 지우셈. 다 병신이고"**; "그 다음에 가장 큰 문제 - 지금 가장 싸보이는게 - 빛이 그대로 반사돼서 그 테두리에 보여버림. 이게 제일 이상한 부분임."; "그 각도 조차도 다 일정해서 완전히 병신임".

## What differs from simulation/3 now

| | simulation/3 | simulation/4 | where |
| --- | --- | --- | --- |
| 페이지 수 | 800 | 300 | `state/opening.ts` |
| 2D 이미지 → 놓는 방식 | 버블마다 한 장 | 같은 유행 무리에 한 장 | `render/materials/media.ts` `mediaSpan` |
| 오브제 → 세트 | (none: every kind) | **원** (opening: simulation/3's) / 선별 (about half) | `objects/kinds/parameters.ts` `OBJECT_SETS`, `objects/kinds/selection.ts` |
| 2D 이미지 → 빛 | (none: what 이전 is) | 현재 · 은은한 빛 / **이전 · simulation/3** (opening since 2026-12-06: "빛 이전 simulation/3 디폴트로. 나머지는 그대로"; 현재 opened until then) / 개선 · 그림이 곧 빛 (거울) / 입체 · 소프트터치 (bubble/9식) | `render/materials/media.ts` `mediaLight` |
| 2D 이미지 → 오리는 방식 | (none) | (none: five were made, then two, then all removed) | — |
| 시스템 → 지치기 시작하는 크기 | 50 | 50 (15, then 30, then back: "디폴트 50 으로 주자", 2026-12-06) | `rules/versions.ts` |
| 시스템 → 처음 유행 수 | 0, no slider | 6, a slider | `rules/versions.ts`, `panels/system-panel.tsx` |
| Canvas, device px a CSS px at most | 2 | 1.5 (`?ratio=2` for 3's) | `loop/frame-loop.ts` |
| 비주얼 → 버블 면적 at the opening | 1 (preset A1's) | 0.8 (2026-12-06: "버블 면적 디폴트 0.5로", corrected in the next message to "0.8"); A1 and A2 carry it | `presets/families.ts` `ALIGNED` |
| 2D 이미지 → 그림 크기 | 1.3 | 0.85 | `render/materials/media.ts` `mediaScale` |
| 관객의 획이 들여오는 그림 | the same for the nth stroke of every visit | drawn at random | `rules/bubbles.ts` `begin` |
| 2D 이미지 → 그림 보정 | (none) | six sliders, all neutral at the opening | `render/materials/media.ts` `mediaGrade` |
| 오브제 → 브랜드 색, 얼굴 사진 색 | sliders, 0 at the opening | removed with their code: always 0 | see below |

Unchanged: the rules, the raft, the goldfish, the presets.
