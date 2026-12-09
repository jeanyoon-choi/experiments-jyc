import type { Dispatch, SetStateAction } from "react";
import { GROUP_LABEL, KINDS_OF, OBJECT_LABELS, onCount, withKinds, type ObjectKind, type ObjectParameters } from "../../objects/kinds/parameters";
import { Chip, Chips } from "../../ui/controls";
import { CatalogueFolds, Fold } from "../kind-chips";
import { BASE_PANEL_GROUPS } from "../kinds";
import { kindOn, kindToggled } from "../object-rules";

type Props = {
  objects: ObjectParameters;
  setObjects: Dispatch<SetStateAction<ObjectParameters>>;
};

/**
 * Each group's kinds folded away, one chip each (pressed: on); a catalogue group's by subgroup. Every group, and every
 * subgroup, starts with 모두 켬 / 모두 끔 (the artist, 2026-12-09: to leave one kind on, the rest had to be turned
 * off one by one, a subgroup at a time); a fold's summary says how many of its kinds are on.
 */
export function KindFolds({ objects, setObjects }: Props) {
  const kindChip = (kind: string) => (
    <Chip key={kind} pressed={kindOn(objects, kind)} onClick={() => setObjects((current) => kindToggled(current, kind))}>
      {OBJECT_LABELS[kind]}
    </Chip>
  );
  const allChips = (kinds: readonly ObjectKind[]) => (
    <>
      <Chip pressed={onCount(objects, kinds) === kinds.length} onClick={() => setObjects((current) => withKinds(current, kinds, true))}>
        모두 켬
      </Chip>
      <Chip pressed={onCount(objects, kinds) === 0} onClick={() => setObjects((current) => withKinds(current, kinds, false))}>
        모두 끔
      </Chip>
    </>
  );
  const counted = (kinds: readonly ObjectKind[]) => `${onCount(objects, kinds)}/${kinds.length}`;
  return (
    <>
      {BASE_PANEL_GROUPS.map((group) => (
        <Fold key={group} id={`objects/kinds/${group}`} summary={`${GROUP_LABEL[group]} · ${counted(KINDS_OF[group])}`}>
          {() => (
            <Chips label={`${GROUP_LABEL[group]} 켜기`}>
              {allChips(KINDS_OF[group])}
              {KINDS_OF[group].map(kindChip)}
            </Chips>
          )}
        </Fold>
      ))}
      <CatalogueFolds
        id="objects/kinds"
        groupNote={(group) => counted(KINDS_OF[group])}
        subNote={(sub) => counted(sub.kinds)}
        head={(group) => <Chips label={`${GROUP_LABEL[group]} 전체 켜기`}>{allChips(KINDS_OF[group])}</Chips>}
        chipsLabel={(group, sub) => `${GROUP_LABEL[group]} · ${sub.label} 켜기`}
        before={(sub) => allChips(sub.kinds)}
        chip={kindChip}
      />
    </>
  );
}
