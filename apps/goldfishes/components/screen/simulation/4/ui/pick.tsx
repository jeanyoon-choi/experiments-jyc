// One choice among a few: a line of small text, then a chip for each option.

import type { ReactNode } from "react";
import { Chip, Chips } from "./chips";
import { Note } from "./panel";

export type PickOption<Value extends string | number> = { readonly value: Value; readonly label: ReactNode };

type PickProps<Value extends string | number> = {
  /** The row's name for assistive technology. */
  label: string;
  /** The line above the chips; omitted, the chips stand alone. */
  note?: ReactNode;
  options: readonly PickOption<Value>[];
  /** The option chosen; null, or a value no option has, presses none. */
  value: Value | null;
  onChange: (value: Value) => void;
};

/** A table of `{ id, label }` as options. */
export const optionsById = <Id extends string | number>(items: readonly { readonly id: Id; readonly label: ReactNode }[]): PickOption<Id>[] => items.map((item) => ({ value: item.id, label: item.label }));

export function Pick<Value extends string | number>({ label, note, options, value, onChange }: PickProps<Value>) {
  return (
    <>
      {note !== undefined && <Note>{note}</Note>}
      <Chips label={label}>
        {options.map((option) => (
          <Chip key={option.value} pressed={value === option.value} onClick={() => onChange(option.value)}>
            {option.label}
          </Chip>
        ))}
      </Chips>
    </>
  );
}
