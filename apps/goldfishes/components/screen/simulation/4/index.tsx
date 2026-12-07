"use client";

// The route's component: the two canvases (the raft's, the goldfish's) and what is wired to them. Each part is its
// own module: every value, state/use-settings.ts; the frame loop, loop/use-frame-loop.ts; the pointer,
// ui/use-field-pointer.ts; the controls, panels/controls.tsx. What the folders are and what this route descends
// from: simulation/docs/4.md.

import { useRef, useState } from "react";
import styles from "./screen.module.css";
import { useFrameLoop } from "./loop/use-frame-loop";
import { Controls } from "./panels/controls";
import { useHiddenUi } from "./panels/hidden-ui"; // X: 화면의 컨트롤 숨김
import { Raft } from "./raft/raft";
import { OPENING } from "./state/opening";
import { useSettings } from "./state/use-settings";
import { useTouchSound } from "./sound/use-touch-sound";
import { cssRgb } from "./ui/css-colour";
import { useFieldPointer } from "./ui/use-field-pointer";

const DESCRIPTION =
  "A living web of pages ranked by PageRank, shown as a raft of foam performing the power iteration. Every page is a bubble as large as its displayed rank, pressed against its neighbours; along every link, each on its own rhythm, a small bubble of rank buds off its source, squeezes between the others and coalesces into the bubble it feeds, so the display converges to PageRank and settles again whenever the web changes. Goldfish watch the bubbles, and a watched bubble grows. Draw a stroke across the field to lay a line of new bubbles along it, all of one new kind.";

const SUMMARY_ID = "screen-summary";

export default function SimulationFour() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fishCanvasRef = useRef<HTMLCanvasElement>(null);
  const [raft] = useState(() => new Raft({ pages: OPENING.pages, groups: OPENING.groups, damping: OPENING.damping }));
  const settings = useSettings(raft);
  const { visual, sound, mode } = settings.state;
  const touchSound = useTouchSound(sound);
  const { loopRef, summary, frameCost, labMorph } = useFrameLoop(raft, { raft: canvasRef, fish: fishCanvasRef }, settings.settingsRef, touchSound.playing);
  const uiHidden = useHiddenUi();
  const pointer = useFieldPointer({
    loopRef,
    mode,
    onLabTap: () => settings.set.lab((current) => ({ ...current, step: current.step + 1 })),
  });

  return (
    // The page behind the canvases is the ground's colour too, so a frame the canvas has not drawn yet (load, resize) is never another colour.
    <main className={styles.page} style={{ background: cssRgb(visual.background) }}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        data-placing={mode !== "lab" || undefined}
        role="application"
        tabIndex={0}
        aria-describedby={SUMMARY_ID}
        data-frame-cost={frameCost || undefined}
        aria-label={DESCRIPTION}
        {...pointer}
      />
      <canvas ref={fishCanvasRef} className={styles.fish} aria-hidden="true" hidden={mode === "lab"} />
      <p id={SUMMARY_ID} className={styles.screenReaderOnly}>
        {summary}
      </p>
      <Controls settings={settings} touchSound={touchSound} labMorph={labMorph} hidden={uiHidden} />
    </main>
  );
}
