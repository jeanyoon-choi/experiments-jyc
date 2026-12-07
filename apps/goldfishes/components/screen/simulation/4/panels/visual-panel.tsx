import { memo, type Dispatch, type SetStateAction } from "react";
import { FAMILY_OPENING, familyOf, LOOK_BASE, sameLook, withLook } from "../looks";
import { OPENING } from "../state/opening";
import type { Visual } from "../state/schema";
import { Chip, Chips, ControlSliders, DIGITS_BY_UNIT, Note, Panel, Pick, Reset, Section } from "../ui/controls";
import { ColourPickers } from "./visual/colour-pickers";
import { HslCoat } from "./visual/hsl-coat";
import { choicesOf, togglesOf, coatLabelOf, FAMILY_OPTIONS, LIVE_OPTIONS, liveOf, looksOf, ROOM_OPTIONS, roomOf, sliderGroupsOf, withRoom } from "./visual/options";

type Props = {
  visual: Visual;
  setVisual: Dispatch<SetStateAction<Visual>>;
  /** Saves every panel's current values as a JSON file (a look to add as a 연출 button). */
  onExport: () => void;
};

/** 비주얼: 재질, 연출 and 환경 open; the colours and each group of sliders folded. */
export const VisualPanel = memo(function VisualPanel({ visual, setVisual, onExport }: Props) {
  const family = familyOf(visual);
  const { looks, exact } = looksOf(visual);
  const coat = coatLabelOf(visual);
  return (
    <Panel id="visual" label="비주얼">
      {/* 재질 first. Everything below is that material's: its 연출, its colour, its sliders; switching opens the
          material on its first 연출. */}
      <Pick
        label="재질"
        note="재질"
        options={FAMILY_OPTIONS}
        value={family}
        onChange={(id) => {
          if (family !== id) setVisual((current) => withLook(current, FAMILY_OPENING[id]));
        }}
      />
      {/* A material with one 연출 has nothing to choose between: the row is left out. */}
      {looks.length > 1 && (
        <>
          <Note>연출</Note>
          <Chips label="연출">
            {/* No 연출 exactly: the one 섞음 was turned on over still shows as chosen. */}
            {looks.map((option) => (
              <Chip key={option.id} pressed={sameLook(visual, option.look, !exact)} onClick={() => setVisual((current) => withLook(current, option.look))}>
                {option.label}
              </Chip>
            ))}
          </Chips>
        </>
      )}
      {choicesOf(visual).map((choice) => (
        <Pick key={choice.key} label={choice.label} note={choice.label} options={choice.options} value={choice.value} onChange={(value) => setVisual((current) => ({ ...current, [choice.key]: value }))} />
      ))}
      {togglesOf(visual).map((toggle) => (
        <Chips key={toggle.key} label={toggle.label}>
          {toggle.options.map((option) => (
            <Chip key={option.bit} pressed={(toggle.mask & option.bit) !== 0} onClick={() => setVisual((current) => ({ ...current, [toggle.key]: Math.round(Number((current as unknown as Record<string, number>)[toggle.key] ?? toggle.mask)) ^ option.bit }))}>
              {option.label}
            </Chip>
          ))}
        </Chips>
      ))}
      <Pick label="환경" note="환경" options={ROOM_OPTIONS} value={roomOf(visual)} onChange={(room) => setVisual((current) => withRoom(current, room))} />
      {/* A live picture hung in the room, beside its light (render/live/source.ts): the 환경 stays as chosen. */}
      <Pick label="라이브 화면" note="라이브 화면" options={LIVE_OPTIONS} value={liveOf(visual)} onChange={(liveScreen) => setVisual((current) => ({ ...current, liveScreen }))} />
      <Section id="visual/colour" title="색">
        <Note>{coat.note}</Note>
        <HslCoat visual={visual} setVisual={setVisual} />
        <ColourPickers visual={visual} setVisual={setVisual} coatLabel={coat.label} />
      </Section>
      {/* Each group of sliders its own fold. */}
      {sliderGroupsOf(visual).map((group) => (
        <Section key={group.title} id={`visual/${group.title}`} title={group.title}>
          {/* A material added while a page was open has no value in its state yet: its default stands in. */}
          <ControlSliders controls={group.controls} values={visual} fallback={LOOK_BASE} digits={DIGITS_BY_UNIT} onChange={(key, value) => setVisual((current) => ({ ...current, [key]: value }))} />
        </Section>
      ))}
      <Reset onClick={() => setVisual(OPENING.visual)}>처음 값으로</Reset>
      <Reset onClick={onExport}>JSON 내려받기</Reset>
    </Panel>
  );
});
