import { useState, type Dispatch, type SetStateAction } from "react";
import type { Visual } from "../../state/schema";
import { Chip, Chips } from "../../ui/controls";
import folds from "../panels.module.css";
import { coatHueOf, shownCoat, withChannel, withMixToggled, type Channel } from "./coat";

type ChannelProps = {
  name: string;
  /** The slider's whole number, and what follows it in the tooltip. */
  shown: number;
  unit: string;
  max: number;
  onChange: (shown: number) => void;
};

function ChannelSlider({ name, shown, unit, max, onChange }: ChannelProps) {
  return (
    <label title={`${shown}${unit}`}>
      {name}
      <input aria-label={name} type="range" min={0} max={max} step={1} value={shown} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

/** The coat by H, S and L, and 섞음; the rules are coat.ts's. */
export function HslCoat({ visual, setVisual }: { visual: Visual; setVisual: Dispatch<SetStateAction<Visual>> }) {
  const [kept, setKept] = useState(() => coatHueOf(visual));
  const coat = shownCoat(visual, kept);
  const change = (channel: Channel, value: number) => {
    if (channel === "h" && !coat.mixed) setKept(value);
    setVisual((current) => withChannel(current, coat, channel, value));
  };
  return (
    <>
      <Chips label="섞음">
        <Chip pressed={coat.mixed} onClick={() => setVisual(withMixToggled)}>
          섞음
        </Chip>
      </Chips>
      <div className={folds.hsl}>
        <ChannelSlider name="H" shown={Math.round(coat.hue)} unit="°" max={360} onChange={(shown) => change("h", shown)} />
        <ChannelSlider name="S" shown={Math.round(coat.shownSat * 100)} unit="%" max={100} onChange={(shown) => change("s", shown / 100)} />
        <ChannelSlider name="L" shown={Math.round(coat.shownLight * 100)} unit="%" max={100} onChange={(shown) => change("l", shown / 100)} />
      </div>
    </>
  );
}
