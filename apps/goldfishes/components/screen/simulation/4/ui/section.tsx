// A fold inside a panel: a panel's most-used settings stay open and the rest fold away under a rule. Whether a
// fold is open is remembered per viewer; its content is made only while open.

import { useState, type ReactNode } from "react";
import { storedOpen, storeOpen } from "./fold-store";
import folds from "./folds.module.css";

type SectionProps = {
  /** Stable id: the remembered open/closed state's key. */
  id: string;
  title: ReactNode;
  /** The current choice, shown after the title while folded or open. */
  value?: ReactNode;
  /** Open on a first visit unless false. */
  defaultOpen?: boolean;
  children: ReactNode | (() => ReactNode);
};

/** A fold under a rule, its arrow the disclosure marker; children made only while open. */
export function Section({ id, title, value, defaultOpen = true, children }: SectionProps) {
  const [open, setOpen] = useState(() => storedOpen(id, defaultOpen));
  return (
    <details
      className={folds.section}
      open={open}
      onToggle={(event) => {
        const next = event.currentTarget.open;
        if (next === open) return;
        setOpen(next);
        storeOpen(id, next);
      }}
    >
      <summary>
        {title}
        {value !== undefined && <span className={folds.value}>{value}</span>}
      </summary>
      {open && <div className={folds.body}>{typeof children === "function" ? children() : children}</div>}
    </details>
  );
}
