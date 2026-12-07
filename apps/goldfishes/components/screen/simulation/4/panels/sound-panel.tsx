import { memo, type Dispatch, type SetStateAction } from "react";
import { SOUND_DEFAULTS, type SoundParameters } from "../sound/sound";
import { ControlSliders, Note, OnOff, Panel, Pick, Reset, Section } from "../ui/controls";
import { ScapeChips } from "./sound/scape-chips";
import { isRaw, PILE_OPTIONS, scapeLabel, shapeTitle, soundControlsOf, soundNote, VERSION_OPTIONS } from "./sound-rules";

type Props = {
  on: boolean;
  onToggle: (on: boolean) => void;
  sound: SoundParameters;
  setSound: Dispatch<SetStateAction<SoundParameters>>;
};

/** 소리: on or off, the version and the volume open; 소리결, then how the sounds pile, ring and break, folded. */
export const SoundPanel = memo(function SoundPanel({ on, onToggle, sound, setSound }: Props) {
  const controls = soundControlsOf(sound);
  const setValue = (key: (typeof controls)[number]["key"], value: number) => setSound((current) => ({ ...current, [key]: value }));
  return (
    <Panel id="sound" label="소리">
      <Note>{soundNote(sound)}</Note>
      <OnOff label="소리 켜기" value={on} onChange={onToggle} />
      <Pick label="버전" options={VERSION_OPTIONS} value={sound.version} onChange={(version) => setSound((current) => ({ ...current, version }))} />
      <ControlSliders controls={controls.filter((control) => control.key === "volume")} values={sound} onChange={setValue} />
      <Section id="sound/scape" title="소리결" value={scapeLabel(sound)} defaultOpen>
        <ScapeChips sound={sound} setSound={setSound} />
      </Section>
      <Section id="sound/shape" title={shapeTitle(sound)}>
        {isRaw(sound) && <Pick label="겹침" options={PILE_OPTIONS} value={sound.pile} onChange={(pile) => setSound((current) => ({ ...current, pile }))} />}
        <ControlSliders controls={controls.filter((control) => control.key !== "volume")} values={sound} onChange={setValue} />
      </Section>
      <Reset onClick={() => setSound(SOUND_DEFAULTS)}>기본값으로</Reset>
    </Panel>
  );
});
