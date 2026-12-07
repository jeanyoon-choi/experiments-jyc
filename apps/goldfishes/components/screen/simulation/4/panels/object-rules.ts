// 오브제's tables and rules: what its rows offer, the current-choice labels, the pages' masks.

import {
  ALL_PAGES,
  CURATED_PAGES,
  FACING_LABELS,
  FACINGS,
  GROUPS,
  hasGroup,
  OBJECT_SETS,
  objectSetOf,
  PORTION_SHOWS,
  SHOW_LABELS,
  type ObjectParameters,
} from "../objects/kinds/parameters";
import { optionsById } from "../ui/pick";

export const SET_OPTIONS = optionsById(OBJECT_SETS);

/** The set the kinds now are, or that they were picked by hand. */
export const setLabel = (objects: ObjectParameters) => OBJECT_SETS.find((set) => set.id === objectSetOf(objects))?.label ?? "직접 고름";

/** 페이지 is any combination of the groups, mixed (a mask): how many of them are on, or 버블 for none. */
export function pagesLabel(objects: ObjectParameters) {
  const on = GROUPS.filter((group) => hasGroup(objects.pages, group)).length;
  return on === 0 ? SHOW_LABELS.bubble : `${on}/${GROUPS.length}`;
}

/** The masks with a chip of their own, before the groups': none (버블), every group, the three the pages open on. */
export const PAGE_MASKS = { none: 0, all: ALL_PAGES, curated: CURATED_PAGES } as const;

export const pagesAre = (objects: ObjectParameters, mask: number) => Math.round(objects.pages) === mask;

/** 모두 선택 pressed: every group; pressed again while every group is on, none (버블), so one press clears them to pick the one or two to test. */
export const allPagesToggled = (pages: number) => (Math.round(pages) === ALL_PAGES ? 0 : ALL_PAGES);

/** What goes back and forth, by its place in the table, which is what `objects.portions` holds. */
export const PORTION_OPTIONS = PORTION_SHOWS.map((show, index) => ({ value: index, label: SHOW_LABELS[show] }));

export function portionLabel(objects: ObjectParameters) {
  const show = PORTION_SHOWS[Math.round(objects.portions)];
  return show === undefined ? undefined : SHOW_LABELS[show];
}

/** The facings by their place in the table, which is what `objects.facing` holds. */
export const FACING_OPTIONS = FACINGS.map((facing, index) => ({ value: index, label: FACING_LABELS[facing] }));

/** One kind turned on or off. */
export const kindOn = (objects: ObjectParameters, kind: string) => objects[`${kind}On`] >= 0.5;
export const kindToggled = (current: ObjectParameters, kind: string): ObjectParameters => ({ ...current, [`${kind}On`]: current[`${kind}On`] >= 0.5 ? 0 : 1 });
