// 네트워크's tables and mappings.

import { FLOOR_RANGE, MAX_GROUPS } from "../web/model";

/** 1 … MAX_GROUPS, each a chip. */
export const GROUP_COUNT_OPTIONS = Array.from({ length: MAX_GROUPS }, (_, index) => ({ value: index + 1, label: index + 1 }));

/** 순위 쏠림: the slider runs over the appeal floor on a log scale, high floor (even) at 0. */
export function floorPosition(floor: number) {
  return 1 - Math.log(floor / FLOOR_RANGE[0]) / Math.log(FLOOR_RANGE[1] / FLOOR_RANGE[0]);
}

export function floorAt(position: number) {
  return FLOOR_RANGE[0] * (FLOOR_RANGE[1] / FLOOR_RANGE[0]) ** (1 - position);
}
