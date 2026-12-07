import type { Dispatch, SetStateAction } from "react";
import { COLOUR_CONTROLS, fromHex, toHex } from "../../looks";
import styles from "../../screen.module.css";
import type { Visual } from "../../state/schema";
import { withCoatHex } from "./coat";

type Props = {
  visual: Visual;
  setVisual: Dispatch<SetStateAction<Visual>>;
  /** What the material calls its coat. */
  coatLabel: string;
};

/** The colour wells: the coat's, then the light's and the ground's. */
export function ColourPickers({ visual, setVisual, coatLabel }: Props) {
  return (
    <div className={styles.colours}>
      <label>
        <input
          aria-label="코팅 색"
          type="color"
          value={toHex(visual.coating)}
          onChange={(event) => {
            const hex = event.target.value;
            setVisual((current) => withCoatHex(current, hex));
          }}
        />
        {coatLabel}
      </label>
      {COLOUR_CONTROLS.map((control) => (
        <label key={control.key}>
          <input
            aria-label={`${control.label} 색`}
            type="color"
            value={toHex(visual[control.key])}
            onChange={(event) => {
              const colour = fromHex(event.target.value);
              setVisual((current) => ({ ...current, [control.key]: colour }));
            }}
          />
          {control.label}
        </label>
      ))}
    </div>
  );
}
