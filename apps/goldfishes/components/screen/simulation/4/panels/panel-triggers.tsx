import { memo } from "react";
import styles from "../screen.module.css";
import type { PanelId } from "../state/schema";
import { panelId } from "../ui/panel";
import { TRIGGERS } from "./panel-icons";

type Props = {
  panel: PanelId | null;
  onToggle: (panel: PanelId) => void;
  soundOn: boolean;
};

/** The round buttons that open one panel at a time. */
export const PanelTriggers = memo(function PanelTriggers({ panel, onToggle, soundOn }: Props) {
  return (
    <div className={styles.triggers}>
      {TRIGGERS.map((trigger) => (
        <button
          key={trigger.id}
          type="button"
          className={styles.trigger}
          aria-label={trigger.label}
          aria-expanded={panel === trigger.id}
          aria-controls={panelId(trigger.id)}
          onClick={() => onToggle(trigger.id)}
        >
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            {trigger.icon(soundOn)}
          </svg>
        </button>
      ))}
    </div>
  );
});
