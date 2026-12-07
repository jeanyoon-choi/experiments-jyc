// One slider, and a table of controls drawn as sliders.

import type { ReactNode } from "react";
import styles from "../screen.module.css";

type SliderProps = {
  label: ReactNode;
  /** Shown after the label; omitted, the label stands alone. */
  output?: ReactNode;
  ariaLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
};

export function Slider({ label, output, ariaLabel, min, max, step, value, onChange }: SliderProps) {
  return (
    <label className={styles.row}>
      <span>
        {label}
        {output !== undefined && (
          <>
            {" "}
            <output>{output}</output>
          </>
        )}
      </span>
      <input
        aria-label={ariaLabel}
        max={max}
        min={min}
        step={step}
        type="range"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

/** A slider: key, label, range, step. */
export type SliderControl<Key extends string> = {
  key: Key;
  label: string;
  min: number;
  max: number;
  step: number;
  /** Its name for assistive technology where that says more than the label. */
  ariaLabel?: string;
  /** Shows its value its own way instead of to the table's digits. */
  format?: (value: number) => ReactNode;
};

/** A `format` of so many decimals. */
export const fixed = (digits: number) => (value: number) => value.toFixed(digits);

/** How many decimals a table's values are shown with: one count for all, or by each slider's step. */
export type Digits = number | ((step: number) => number);
/** 2 decimals under a step of 1, else none (비주얼, 전파, 생애주기). */
export const DIGITS_BY_UNIT: Digits = (step) => (step < 1 ? 2 : 0);
/** 3 decimals under a step of 0.01, else 2 (액체). */
export const DIGITS_FINE: Digits = (step) => (step < 0.01 ? 3 : 2);

type ControlSlidersProps<Key extends string> = {
  controls: readonly SliderControl<Key>[];
  values: { readonly [K in Key]: number };
  /** Stands in for a value the state does not hold yet. */
  fallback?: { readonly [K in Key]: number };
  digits?: Digits;
  onChange: (key: Key, value: number) => void;
};

/** A table of controls as sliders, one each, its value shown to the table's digits unless it has its own `format`. */
export function ControlSliders<Key extends string>({ controls, values, fallback, digits = 2, onChange }: ControlSlidersProps<Key>) {
  return controls.map((control) => {
    const value = fallback ? (values[control.key] ?? fallback[control.key]) : values[control.key];
    return (
      <Slider
        key={control.key}
        label={control.label}
        output={control.format ? control.format(value) : value.toFixed(typeof digits === "number" ? digits : digits(control.step))}
        ariaLabel={control.ariaLabel ?? control.label}
        min={control.min}
        max={control.max}
        step={control.step}
        value={value}
        onChange={(next) => onChange(control.key, next)}
      />
    );
  });
}
