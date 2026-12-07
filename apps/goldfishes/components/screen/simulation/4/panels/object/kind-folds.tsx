import type { Dispatch, SetStateAction } from "react";
import { GROUP_LABEL, KINDS_OF, OBJECT_LABELS, onCount, withKinds, type ObjectParameters } from "../../objects/kinds/parameters";
import { Chip, Chips } from "../../ui/controls";
import { CatalogueFolds, Fold } from "../kind-chips";
import { BASE_PANEL_GROUPS } from "../kinds";
import { kindOn, kindToggled } from "../object-rules";

type Props = {
  objects: ObjectParameters;
  setObjects: Dispatch<SetStateAction<ObjectParameters>>;
};

/** Each group's kinds folded away, one chip each (pressed: on); a catalogue group's by subgroup, each with 모두 켬 / 모두 끔. */
export function KindFolds({ objects, setObjects }: Props) {
  const kindChip = (kind: string) => (
    <Chip key={kind} pressed={kindOn(objects, kind)} onClick={() => setObjects((current) => kindToggled(current, kind))}>
      {OBJECT_LABELS[kind]}
    </Chip>
  );
  return (
    <>
      {BASE_PANEL_GROUPS.map((group) => (
        <Fold key={group} id={`objects/kinds/${group}`} summary={`${GROUP_LABEL[group]} · 세부`}>
          {() => <Chips label={`${GROUP_LABEL[group]} 켜기`}>{KINDS_OF[group].map(kindChip)}</Chips>}
        </Fold>
      ))}
      <CatalogueFolds
        id="objects/kinds"
        groupNote={() => "세부"}
        subNote={(sub) => `${onCount(objects, sub.kinds)}/${sub.kinds.length}`}
        chipsLabel={(group, sub) => `${GROUP_LABEL[group]} · ${sub.label} 켜기`}
        before={(sub) => (
          <>
            <Chip pressed={onCount(objects, sub.kinds) === sub.kinds.length} onClick={() => setObjects((current) => withKinds(current, sub.kinds, true))}>
              모두 켬
            </Chip>
            <Chip pressed={onCount(objects, sub.kinds) === 0} onClick={() => setObjects((current) => withKinds(current, sub.kinds, false))}>
              모두 끔
            </Chip>
          </>
        )}
        chip={kindChip}
      />
    </>
  );
}
