// Toggle buttons in a row, and the reset button.

import type { ReactNode } from "react";
import styles from "../screen.module.css";

/** A row of toggle buttons. */
export function Chips({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.chips} role="group" aria-label={label}>
      {children}
    </div>
  );
}

export function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}

const OFF_ON = ["끔", "켬"] as const;

/** A pair of chips, off then on (끔 · 켬 unless `labels`). A number is on from 0.5. */
export function OnOff({ label, value, labels = OFF_ON, onChange }: { label: string; value: number | boolean; labels?: readonly [ReactNode, ReactNode]; onChange: (on: boolean) => void }) {
  const off = typeof value === "boolean" ? !value : value < 0.5;
  const on = typeof value === "boolean" ? value : value >= 0.5;
  return (
    <Chips label={label}>
      <Chip pressed={off} onClick={() => onChange(false)}>
        {labels[0]}
      </Chip>
      <Chip pressed={on} onClick={() => onChange(true)}>
        {labels[1]}
      </Chip>
    </Chips>
  );
}

export function Reset({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={styles.reset} onClick={onClick}>
      {children}
    </button>
  );
}
