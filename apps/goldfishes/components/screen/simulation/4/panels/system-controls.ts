// 시스템's sliders: the amounts of the rules (rules/versions.ts), by whose they are.

import type { System } from "../rules/versions";
import { fixed, type SliderControl } from "../ui/slider";

type Control = SliderControl<keyof System & string>;

export const BUBBLE_CONTROLS: readonly Control[] = [
  { key: "burstAt", label: "지치기 시작하는 크기 (평균 몫의 몇 배)", ariaLabel: "버블이 지치기 시작하는 크기", min: 5, max: 120, step: 1, format: fixed(0) },
  { key: "recovery", label: "회복하는 시간 (초)", ariaLabel: "지친 버블이 회복하는 시간", min: 2, max: 90, step: 1, format: (seconds) => `${seconds.toFixed(0)}초` },
  { key: "trends", label: "처음 유행 수 (0: 버블마다 제 것; 바꾸면 유행이 다시 나뉩니다)", ariaLabel: "버블들이 처음에 나눠 갖는 유행의 수", min: 0, max: 24, step: 1, format: fixed(0) },
  { key: "perFish", label: "금붕어 한 마리의 힘 (0: 무리 전체로 나눔, 1: 한 마리가 그대로)", ariaLabel: "금붕어 한 마리가 품질에 주는 힘", min: 0, max: 1, step: 0.05, format: fixed(2) },
];

export const FISH_CONTROLS: readonly Control[] = [{ key: "taste", label: "취향의 세기 (0: 취향 없음)", ariaLabel: "금붕어의 취향이 고르는 데 드는 세기", min: 0, max: 3, step: 0.1, format: fixed(1) }];

export const STROKE_CONTROLS: readonly Control[] = [
  { key: "strokeSize", label: "놓이는 크기 (버블 평균 몫의 몇 배)", ariaLabel: "획으로 놓이는 버블의 크기", min: 0.5, max: 10, step: 0.5, format: fixed(1) },
  { key: "strokeQuality", label: "놓일 때의 매력 (전파의 새 버블은 1.5)", ariaLabel: "획으로 놓이는 버블의 매력", min: 0, max: 6, step: 0.1, format: fixed(1) },
];
