// What 랩 folds out above the mode switch (mode-control.tsx). The liquid's settings are the objects'
// (objects/kinds/parameters.ts), so whatever is tuned in the 랩 is what the raft does.

import type { Dispatch, SetStateAction } from "react";
import type { LabSettings } from "../objects/morph/lab";
import { LIQUID_CONTROLS } from "../objects/morph/liquid";
import type { ObjectParameters } from "../objects/kinds/parameters";
import base from "../screen.module.css";
import { Chip, Chips, ControlSliders, DIGITS_FINE, Note, Pick, Reset, Section, Slider } from "../ui/controls";
import { KindChips } from "./kind-chips";
import { FIRST_KINDS, kindLabel } from "./kinds";
import { LAB_MOTION_CONTROLS, LAB_TOGGLES, labReset, liquidReset, SEQUENCE_OPTIONS, STYLE_OPTIONS, withStyle, withTarget } from "./lab-rules";
import { MODE_SETTINGS_ID } from "./mode-settings-id";

type Props = {
  objects: ObjectParameters;
  setObjects: Dispatch<SetStateAction<ObjectParameters>>;
  lab: LabSettings;
  setLab: Dispatch<SetStateAction<LabSettings>>;
  /** The 랩's morph under way (field kinds). */
  labMorph: { from: string; to: string };
};

export function LabPanel({ objects, setObjects, lab, setLab, labMorph }: Props) {
  return (
    <div id={MODE_SETTINGS_ID} className={base.panel} role="group" aria-label="랩">
      <p className={base.heading}>랩 · 오브제 하나씩</p>
      <Note>
        지금 {kindLabel(labMorph.from)} → {kindLabel(labMorph.to)} · 화면을 누르면 다음으로
      </Note>
      <KindChips label="모핑할 형태" first={FIRST_KINDS} labelOf={kindLabel} pressed={(kind) => labMorph.to === kind} onPick={(kind) => setLab((current) => withTarget(current, kind))} />
      <Pick label="순서" note="순서" options={SEQUENCE_OPTIONS} value={lab.sequence} onChange={(sequence) => setLab((current) => ({ ...current, sequence }))} />
      <Chips label="넘김">
        {LAB_TOGGLES.map((toggle) => (
          <Chip key={toggle.id} pressed={toggle.on(lab)} onClick={() => setLab(toggle.toggled)}>
            {toggle.label}
          </Chip>
        ))}
      </Chips>
      {lab.scrub >= 0 && (
        <Slider label="모핑 진행" output={lab.scrub.toFixed(2)} ariaLabel="모핑 진행" min={0} max={1} step={0.005} value={lab.scrub} onChange={(value) => setLab((current) => ({ ...current, scrub: value }))} />
      )}
      <Section id="lab/motion" title="시간 · 크기 · 회전">
        <ControlSliders controls={LAB_MOTION_CONTROLS} values={lab} onChange={(key, value) => setLab((current) => ({ ...current, [key]: value }))} />
      </Section>
      <Section id="lab/liquid" title="액체 (군집에도 그대로)">
        <Pick label="모핑 방식" options={STYLE_OPTIONS} value={Math.round(objects.style)} onChange={(index) => setObjects((current) => withStyle(current, index))} />
        <ControlSliders controls={LIQUID_CONTROLS} values={objects} digits={DIGITS_FINE} onChange={(key, value) => setObjects((current) => ({ ...current, [key]: value }))} />
      </Section>
      <Reset
        onClick={() => {
          setObjects(liquidReset);
          setLab(labReset);
        }}
      >
        랩 · 액체 기본값으로
      </Reset>
    </div>
  );
}
