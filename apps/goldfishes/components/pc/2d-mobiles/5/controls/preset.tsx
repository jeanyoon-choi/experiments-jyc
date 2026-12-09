// The route's presets (model/tuning.ts PRESETS), above the modes at the bottom left, in the manner of
// screen/simulation/4's preset switch (user, 2026-12-09): one button says which of them the values now are,
// the arrows either side step to its neighbours, and [ and ], ← and → step too.

import type { Dispatch, SetStateAction } from "react";
import { PRESETS, presetOf, withPreset, type Tuning } from "../model/tuning";
import styles from "./mode.module.css";
import { usePresetKeys } from "./use-preset-keys";

export function PresetSwitch({ tuning, setTuning }: { tuning: Tuning; setTuning: Dispatch<SetStateAction<Tuning>> }) {
  const shown = presetOf(tuning);
  const step = (by: number) =>
    setTuning((current) => {
      const now = presetOf(current);
      const at = now ? PRESETS.indexOf(now) : by > 0 ? -1 : 0;
      return withPreset(current, PRESETS[(at + by + PRESETS.length) % PRESETS.length]!);
    });
  usePresetKeys(step);
  return (
    <div className={styles.switch} role="group" aria-label="프리셋">
      <button type="button" aria-label="이전 프리셋" onClick={() => step(-1)}>
        ‹
      </button>
      <span className={styles.preset}>
        <b>{shown ? shown.label : "—"}</b> {shown ? shown.name : "직접 조정"}
      </span>
      <button type="button" aria-label="다음 프리셋" onClick={() => step(1)}>
        ›
      </button>
    </div>
  );
}
