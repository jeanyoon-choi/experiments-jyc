// Everything on the screen that is a control: the mode switch with its preset, the panels and their triggers.
// index.tsx hands it the settings and knows nothing of which panel is open or what each one takes
// (panel-wiring.tsx).

import { useCallback, useState } from "react";
import styles from "../screen.module.css";
import type { PanelId } from "../state/schema";
import { ModeControl } from "./mode-control";
import { PanelTriggers } from "./panel-triggers";
import { PANELS, type Wiring } from "./panel-wiring";

type Props = Wiring & {
  /** The 랩's morph as the frame loop reports it (the mode switch shows it). */
  labMorph: { from: string; to: string };
  /** X: every control hidden; they stay mounted, so the panels keep their state. */
  hidden: boolean;
};

export function Controls({ settings, touchSound, labMorph, hidden }: Props) {
  const [panel, setPanel] = useState<PanelId | null>(null);
  const togglePanel = useCallback((id: PanelId) => setPanel((current) => (current === id ? null : id)), []);
  const { state, set, actions, preset } = settings;
  return (
    <div hidden={hidden}>
      <ModeControl mode={state.mode} onMode={set.mode} objects={state.objects} setObjects={set.objects} lab={state.lab} setLab={set.lab} labMorph={labMorph} spread={state.spread} setSpread={set.spread} preset={preset} onPreset={actions.preset} />
      <div className={styles.control}>
        {panel && PANELS[panel]({ settings, touchSound })}
        <PanelTriggers panel={panel} onToggle={togglePanel} soundOn={touchSound.on} />
      </div>
    </div>
  );
}
