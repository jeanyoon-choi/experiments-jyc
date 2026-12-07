import { memo } from "react";
import type { System } from "../rules/versions";
import { ControlSliders, Note, Panel, Section } from "../ui/controls";
import { BUBBLE_CONTROLS, FISH_CONTROLS, STROKE_CONTROLS } from "./system-controls";

type Props = { system: System; onSystem: (change: Partial<System>) => void };

/** 시스템: the amounts of the rules (rules/versions.ts), by whose they are. */
export const SystemPanel = memo(function SystemPanel({ system, onSystem }: Props) {
  const change = (key: keyof System, value: number) => onSystem({ [key]: value });
  return (
    <Panel id="system" label="시스템">
      <Section id="system/bubble" title="버블">
        <Note>판을 움직이는 것: 너무 커진 버블이 지쳐서 터지고 다시 회복하는 순환, 그리고 금붕어.</Note>
        <ControlSliders controls={BUBBLE_CONTROLS} values={system} onChange={change} />
      </Section>
      <Section id="system/fish" title="금붕어">
        <ControlSliders controls={FISH_CONTROLS} values={system} onChange={change} />
      </Section>
      <Section id="system/stroke" title="관객의 획">
        <ControlSliders controls={STROKE_CONTROLS} values={system} onChange={change} />
      </Section>
    </Panel>
  );
});
