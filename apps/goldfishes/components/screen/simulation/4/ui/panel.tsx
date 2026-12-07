// The frame of an option panel and its line of small text. A leaf: nothing of the experiment but its CSS.

import type { ReactNode } from "react";
import styles from "../screen.module.css";
import folds from "./folds.module.css";

/** The element id of a panel: what its trigger's `aria-controls` points at. */
export const panelId = (id: string) => `panel-${id}`;

export function Panel({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div id={panelId(id)} className={`${styles.panel} ${folds.panel}`} role="group" aria-label={label}>
      <p className={styles.heading}>{label}</p>
      {children}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className={styles.note}>{children}</p>;
}
