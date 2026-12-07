import type { Dispatch, SetStateAction } from "react";
import { GROUPS, hasGroup, SHOW_LABELS, toggledGroup, type ObjectParameters } from "../../objects/kinds/parameters";
import { Chip, Chips } from "../../ui/controls";
import { allPagesToggled, PAGE_MASKS, pagesAre } from "../object-rules";

type Props = {
  objects: ObjectParameters;
  setObjects: Dispatch<SetStateAction<ObjectParameters>>;
};

/** 페이지: any combination of the groups, mixed. 버블 clears them, 모두 선택 takes every group, 3종 the three the pages open on. */
export function PagesChips({ objects, setObjects }: Props) {
  const setPages = (pages: (current: number) => number) => setObjects((current) => ({ ...current, pages: pages(current.pages) }));
  return (
    <Chips label="페이지">
      <Chip pressed={pagesAre(objects, PAGE_MASKS.none)} onClick={() => setPages(() => PAGE_MASKS.none)}>
        {SHOW_LABELS.bubble}
      </Chip>
      <Chip pressed={pagesAre(objects, PAGE_MASKS.all)} onClick={() => setPages(allPagesToggled)}>
        모두 선택
      </Chip>
      <Chip pressed={pagesAre(objects, PAGE_MASKS.curated)} onClick={() => setPages(() => PAGE_MASKS.curated)}>
        3종 (로고 · 통화 · 앱)
      </Chip>
      {GROUPS.map((group) => (
        <Chip key={group} pressed={hasGroup(objects.pages, group)} onClick={() => setPages((pages) => toggledGroup(pages, group))}>
          {SHOW_LABELS[group]}
        </Chip>
      ))}
    </Chips>
  );
}
