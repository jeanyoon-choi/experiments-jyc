import { memo, type Dispatch, type SetStateAction } from "react";
import { OBJECT_CONTROLS, OBJECT_DEFAULTS, objectSetOf, withObjectSet, type ObjectParameters } from "../objects/kinds/parameters";
import { ControlSliders, Note, OnOff, Panel, Pick, Reset, Section } from "../ui/controls";
import { KindFolds } from "./object/kind-folds";
import { PagesChips } from "./object/pages-chips";
import { FACING_OPTIONS, pagesLabel, PORTION_OPTIONS, portionLabel, SET_OPTIONS, setLabel } from "./object-rules";

type Props = {
  objects: ObjectParameters;
  setObjects: Dispatch<SetStateAction<ObjectParameters>>;
};

/** 오브제's panel: what the pages are shown as, open; what goes back and forth, the form's settings, and each group's kinds folded away. */
export const ObjectPanel = memo(function ObjectPanel({ objects, setObjects }: Props) {
  return (
    <Panel id="objects" label="오브제">
      {/* 세트: every kind, or the half that are one plump body (kinds/selection.ts). */}
      <Section id="objects/set" title="세트" value={setLabel(objects)} defaultOpen>
        <Pick label="세트" options={SET_OPTIONS} value={objectSetOf(objects)} onChange={(id) => setObjects((current) => withObjectSet(current, id))} />
      </Section>
      <Section id="objects/pages" title="페이지" value={pagesLabel(objects)} defaultOpen>
        <PagesChips objects={objects} setObjects={setObjects} />
      </Section>
      <Section id="objects/portions" title="왔다갔다 하는 것" value={portionLabel(objects)}>
        <Pick label="왔다갔다 하는 것" options={PORTION_OPTIONS} value={Math.round(objects.portions)} onChange={(portions) => setObjects((current) => ({ ...current, portions }))} />
        {/* 모핑: on, whatever is under way morphs at both ends of its link. */}
        <Note>모핑</Note>
        <OnOff label="모핑" value={objects.portionMorph} onChange={(on) => setObjects((current) => ({ ...current, portionMorph: on ? 1 : 0 }))} />
      </Section>
      <Section id="objects/form" title="모양">
        <Pick label="각도" note="각도" options={FACING_OPTIONS} value={Math.round(objects.facing)} onChange={(facing) => setObjects((current) => ({ ...current, facing }))} />
        <ControlSliders controls={OBJECT_CONTROLS} values={objects} onChange={(key, value) => setObjects((current) => ({ ...current, [key]: value }))} />
      </Section>
      <KindFolds objects={objects} setObjects={setObjects} />
      <Reset onClick={() => setObjects(OBJECT_DEFAULTS)}>오브제 기본값으로</Reset>
    </Panel>
  );
});
