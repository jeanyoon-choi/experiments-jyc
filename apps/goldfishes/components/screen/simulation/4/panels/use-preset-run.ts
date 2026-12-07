// The presets as one run (A1 … A5, B1 … B4) to step through.

import { useRef } from "react";
import type { Preset, PresetFamily } from "../presets";

/** Which of the run the values now are, choosing one, and stepping: from the last one chosen once a value has been moved. */
export function usePresetRun(families: readonly PresetFamily[], preset: Preset | null, onPreset: (preset: Preset) => void) {
  const run = families.flatMap((family) => family.items);
  const now = preset ? run.indexOf(preset) : -1;
  const last = useRef(now);
  const choose = (at: number) => {
    const entry = run[(at + run.length) % run.length];
    if (!entry) return;
    last.current = run.indexOf(entry);
    onPreset(entry);
  };
  const step = (by: number) => choose((now >= 0 ? now : Math.max(last.current, 0)) + by);
  return { shown: now >= 0 ? run[now]! : null, choose: (item: Preset) => choose(run.indexOf(item)), step };
}
