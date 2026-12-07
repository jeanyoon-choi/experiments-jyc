import type { Dispatch, SetStateAction } from "react";
import type { SoundParameters } from "../../sound/sound";
import { Chip, Chips, Pick } from "../../ui/controls";
import { isRaw, RAW_OPTION_GROUPS, REAL_OPTIONS, SCAPE_OPTIONS } from "../sound-rules";

type Props = {
  sound: SoundParameters;
  setSound: Dispatch<SetStateAction<SoundParameters>>;
};

/** 소리결's chips: the version's own table. */
export function ScapeChips({ sound, setSound }: Props) {
  if (sound.version === 3) return <Pick label="소리결" options={REAL_OPTIONS} value={sound.real} onChange={(real) => setSound((current) => ({ ...current, real }))} />;
  if (!isRaw(sound)) return <Pick label="소리결" options={SCAPE_OPTIONS} value={sound.scape} onChange={(scape) => setSound((current) => ({ ...current, scape }))} />;
  return (
    <>
      <Chips label="소리결">
        <Chip pressed={sound.raw === "mixed"} onClick={() => setSound((current) => ({ ...current, raw: "mixed" }))}>
          섞임
        </Chip>
      </Chips>
      {RAW_OPTION_GROUPS.map((group) => (
        <Pick key={group.label} label={group.label} note={group.label} options={group.options} value={sound.raw} onChange={(raw) => setSound((current) => ({ ...current, raw }))} />
      ))}
    </>
  );
}
