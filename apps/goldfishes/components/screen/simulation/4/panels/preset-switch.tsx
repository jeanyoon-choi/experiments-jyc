// The presets (presets/families.ts): one button shows which of them the values now are, steps to its neighbours and
// opens the list; [ and ], ← and → step too.

import { memo, useState } from "react";
import type { Preset, PresetFamily } from "../presets";
import styles from "./mode-control.module.css";
import { usePresetKeys } from "./use-preset-keys";
import { usePresetRun } from "./use-preset-run";

type Props = {
  /** Families of numbered members, which of them the values now are (null: none), and choosing one. */
  families: readonly PresetFamily[];
  preset: Preset | null;
  onPreset: (preset: Preset) => void;
};

const LIST_ID = "preset-list";

export const PresetSwitch = memo(function PresetSwitch({ families, preset, onPreset }: Props) {
  const [listed, setListed] = useState(false);
  const { shown, choose, step } = usePresetRun(families, preset, onPreset);
  usePresetKeys(step);
  return (
    <>
      {listed && (
        <div id={LIST_ID} className={styles.presets} role="group" aria-label="프리셋 목록">
          {families.map((family) => (
            <div key={family.letter} className={styles.family} role="group" aria-label={`${family.letter} ${family.label}`}>
              <p>
                <b>{family.letter}</b> {family.label}
              </p>
              {family.items.map((item) => (
                <button key={item.id} type="button" aria-pressed={preset === item} onClick={() => choose(item)}>
                  <b>{item.label}</b> {item.name}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
      <div className={`${styles.switch} ${styles.presetSwitch}`} role="group" aria-label="프리셋">
        <button type="button" className={styles.fold} aria-label="이전 프리셋" onClick={() => step(-1)}>
          ‹
        </button>
        <button type="button" className={styles.preset} aria-expanded={listed} aria-controls={LIST_ID} onClick={() => setListed((current) => !current)}>
          <b>{shown ? shown.label : "—"}</b> {shown ? shown.name : "직접 조정"}
        </button>
        <button type="button" className={styles.fold} aria-label="다음 프리셋" onClick={() => step(1)}>
          ›
        </button>
      </div>
    </>
  );
});
