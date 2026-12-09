# simulation/4 · 대소 차이: the bubbles' sizes

A record: dated entries in the order they happened, with the artist's words; nothing here is rewritten when a later entry changes it. What the route is now: [simulation/4](../../4.md). The other records: [the log's index](./README.md).

## 대소 차이: which controls, and one try undone

The try (5): 시스템 → 지치기 시작하는 크기 **15** (was 50). It is in fair shares (1/N), so on 300 bubbles 50 lets one bubble hold a sixth of the raft. Headless runs (`study/ladder.ts`, step 4, 180 s, one seed, means of 110–180 s):

| 페이지 | 지치기 시작 | 순위 쏠림 floor | widest (largest radius / median) | topTenth (area share of the largest tenth) | topKind (area share of the largest trend) | trends seen at once |
| --- | --- | --- | --- | --- | --- | --- |
| 800 | 50 | 0.21 | 18.0 | 0.86 | 0.31 | 7.6 |
| 300 | 50 | 0.21 | 17.6 | 0.86 | **0.83** | 1.7 |
| 300 | 19 | 0.21 | 11.1 | 0.80 | 0.35 | 7.9 |
| 300 | 15 | 0.21 | 10.0 | 0.77 | 0.25 | 10.0 |
| 300 | 12 | 0.21 | 8.9 | 0.71 | 0.22 | 13.0 |
| 300 | 19 | 1 | 10.6 | 0.75 | 0.38 | 6.8 |
| 300 | 19 | 3 | 10.2 | 0.72 | 0.82 | 3.4 |

```sh
PAGES=300 BURST=15 node components/screen/simulation/4/study/ladder.ts 4   # from apps/goldfishes; FLOOR=1 too
```

**The artist on 15: "bubble 간 대소 너무 죽음 - 이전으로 다시 복구해버리자. 너무 죽어버림."** Put back to 50 the same day; then, by the artist, **30** ("이거 우선 30으로 쓰고"), which is the opening now. 30 was not run headless. What the runs still say of 50 on 300 bubbles, for whoever tunes it next: one trend holds about four fifths of the area and does not give way (in the model, without strokes; the run was made before 처음 유행 수 6, with every bubble its own face).

The controls, by how directly each moves the difference between large and small:

- **시스템 → 지치기 시작하는 크기** (5–120, 50): how many fair shares a bubble may hold before it tires and bursts. Lower: the largest are smaller and more of them are mid-sized (15 was "dead"). Higher: fewer, larger. It opened at 30 from 2026-12-05 by the artist's word; on 2026-12-06: "디폴트 50 으로 주자", simulation/3's value. This is the one that is read; 네트워크 → 터지는 크기 is **not** read while 시스템 → 버블의 품질 is "금붕어가 볼 때만 오름" (the opening) — `raft/raft.ts` takes the system's value then.
- **시스템 → 회복하는 시간** (30 s): how long a burst bubble stays small.
- **네트워크 → 순위 쏠림** (A1 sets the floor 0.21): how far attention favours what is already large. In the runs above a more even floor (3) did not help: one trend took over.
- **금붕어 → 품질에 주는 영향** (20) and **영향 상한** (9.1): how far a watched bubble swells.
- **네트워크 → 페이지 수** (300): a fair share is 1/N, so the same 지치기 시작하는 크기 is a larger bubble with fewer pages.
- **비주얼 → 버블 면적** (A1: 1): every bubble's size together, not their difference.
