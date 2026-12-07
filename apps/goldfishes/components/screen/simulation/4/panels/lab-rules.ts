// 랩's tables and rules: what its rows offer, what its toggles do, what its reset keeps.

import { LAB_DEFAULTS, type LabSettings } from "../objects/morph/lab";
import { LIQUID_DEFAULTS, MORPH_STYLES } from "../objects/morph/liquid";
import { LAB_SEQUENCE_LABELS, LAB_SEQUENCES } from "../objects/morph/morph";
import type { ObjectParameters } from "../objects/kinds/parameters";
import { fixed, type SliderControl } from "../ui/slider";

export const SEQUENCE_OPTIONS = LAB_SEQUENCES.map((sequence) => ({ value: sequence, label: LAB_SEQUENCE_LABELS[sequence] }));

/** The morph styles by their place in the table, which is what `objects.style` holds. */
export const STYLE_OPTIONS = MORPH_STYLES.map((style, index) => ({ value: index, label: style.label }));

/** A style chosen brings its own duration. */
export const withStyle = (current: ObjectParameters, index: number): ObjectParameters => ({ ...current, style: index, duration: MORPH_STYLES[index]!.duration });

const flipped = (value: number) => (value >= 0.5 ? 0 : 1);

/** 넘김's toggles. 한 순간 멈춤 holds the morph at `scrub` (from 0.4), -1 while it runs. */
export const LAB_TOGGLES: readonly { id: string; label: string; on: (lab: LabSettings) => boolean; toggled: (lab: LabSettings) => LabSettings }[] = [
  { id: "auto", label: "자동 넘김", on: (lab) => lab.auto >= 0.5, toggled: (lab) => ({ ...lab, auto: flipped(lab.auto) }) },
  { id: "all", label: "꺼진 오브제도", on: (lab) => lab.all >= 0.5, toggled: (lab) => ({ ...lab, all: flipped(lab.all) }) },
  { id: "scrub", label: "한 순간 멈춤", on: (lab) => lab.scrub >= 0, toggled: (lab) => ({ ...lab, scrub: lab.scrub >= 0 ? -1 : 0.4 }) },
];

export const LAB_MOTION_CONTROLS: readonly SliderControl<"hold" | "scale" | "turn">[] = [
  { key: "hold", label: "머무는 시간 (초)", ariaLabel: "머무는 시간", min: 0, max: 8, step: 0.1, format: fixed(1) },
  { key: "scale", label: "크기", min: 0.3, max: 1.6, step: 0.01, format: fixed(2) },
  { key: "turn", label: "회전", min: -Math.PI, max: Math.PI, step: 0.01, format: (turn) => `${Math.round((turn * 180) / Math.PI)}°` },
];

/** A kind pressed: the target, and one more press (the same kind again counts). */
export const withTarget = (current: LabSettings, kind: string): LabSettings => ({ ...current, target: kind, pick: current.pick + 1 });

/** The liquid back to its defaults: the style chosen stays (each route opens on its own), its duration the style's. */
export const liquidReset = (current: ObjectParameters): ObjectParameters => ({ ...current, ...LIQUID_DEFAULTS, style: current.style, duration: MORPH_STYLES[Math.round(current.style)]!.duration });

/** The 랩 back to its defaults, where it is in its sequence kept. */
export const labReset = (current: LabSettings): LabSettings => ({ ...LAB_DEFAULTS, target: current.target, pick: current.pick, step: current.step });
