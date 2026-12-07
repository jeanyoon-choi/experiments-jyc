// What 전파 folds out above the mode switch (mode-control.tsx).

import type { Dispatch, SetStateAction } from "react";
import { GROUPS, hasGroup, SHOW_LABELS, toggledGroup } from "../objects/kinds/parameters";
import base from "../screen.module.css";
import { SPREAD_CONTROLS, SPREAD_DEFAULTS, type SpreadParameters } from "../spread/contagion";
import { Chip, Chips, ControlSliders, DIGITS_BY_UNIT, Note, Pick, Reset, Section } from "../ui/controls";
import { KindChips } from "./kind-chips";
import { FIRST_KINDS, kindLabel } from "./kinds";
import styles from "./mode-control.module.css";
import { MODE_SETTINGS_ID } from "./mode-settings-id";
import { armedStrain, ROUTE_OPTIONS, STRAIN_OPTIONS } from "./spread-rules";

type Props = {
  spread: SpreadParameters;
  setSpread: Dispatch<SetStateAction<SpreadParameters>>;
};

export function SpreadPanel({ spread, setSpread }: Props) {
  const armed = armedStrain(spread);
  return (
    <div id={MODE_SETTINGS_ID} className={base.panel} role="group" aria-label="전파">
      <p className={base.heading}>전파 · 색과 형태의 전염</p>
      <Note>① 색 → ② 오브제를 고르고 ③ 화면을 누르면 그 자리에, 누른 채 그으면 지나간 길을 따라 줄줄이 들어와 (손가락 여럿도), 맞닿은 (또는 링크된) 버블로 그 색이 번진다</Note>
      <div className={styles.strains} role="group" aria-label="① 색">
        {STRAIN_OPTIONS.map((strain) => (
          <button
            key={strain.id}
            type="button"
            className={styles.strain}
            style={{ background: strain.css }}
            aria-pressed={Math.round(spread.strain) === strain.index}
            aria-label={strain.name}
            onClick={() => setSpread((current) => ({ ...current, strain: strain.index }))}
          />
        ))}
      </div>
      <KindChips label="② 오브제" first={FIRST_KINDS} labelOf={kindLabel} pressed={(kind) => spread.pick === kind} onPick={(kind) => setSpread((current) => ({ ...current, pick: kind }))} />
      <p className={styles.armed} style={{ borderColor: armed.css }}>
        <span style={{ background: armed.css }} aria-hidden="true" />③ 누르거나 그으면 {armed.name} {kindLabel(spread.pick)}
      </p>
      <Section id="spread/unit" title="유닛">
        <Note>페이지가 무엇으로 보이나</Note>
        <Chips label="유닛">
          {/* Any combination of the groups, as the pages': 버블 clears them. */}
          <Chip pressed={Math.round(spread.unit) === 0} onClick={() => setSpread((current) => ({ ...current, unit: 0 }))}>
            {SHOW_LABELS.bubble}
          </Chip>
          {GROUPS.map((group) => (
            <Chip key={group} pressed={hasGroup(spread.unit, group)} onClick={() => setSpread((current) => ({ ...current, unit: toggledGroup(current.unit, group) }))}>
              {SHOW_LABELS[group]}
            </Chip>
          ))}
        </Chips>
      </Section>
      <Section id="spread/route" title="번짐">
        <Pick label="경로" note="경로" options={ROUTE_OPTIONS} value={Math.round(spread.route)} onChange={(route) => setSpread((current) => ({ ...current, route }))} />
        <Chips label="모양도 전파">
          <Chip pressed={spread.shape >= 0.5} onClick={() => setSpread((current) => ({ ...current, shape: current.shape >= 0.5 ? 0 : 1 }))}>
            모양도 전파
          </Chip>
        </Chips>
        <ControlSliders controls={SPREAD_CONTROLS} values={spread} digits={DIGITS_BY_UNIT} onChange={(key, value) => setSpread((current) => ({ ...current, [key]: value }))} />
      </Section>
      <Reset onClick={() => setSpread(SPREAD_DEFAULTS)}>전파 기본값으로</Reset>
    </div>
  );
}
