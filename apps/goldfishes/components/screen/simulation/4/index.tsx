"use client";

// The route's component: the two canvases (the raft's, the goldfish's) and what is wired to them. Each part is its
// own module: every value, state/use-settings.ts; the frame loop, loop/use-frame-loop.ts; the pointer,
// ui/use-field-pointer.ts; the controls, panels/controls.tsx. What the folders are and what this route descends
// from: simulation/docs/4.md.

import { useRef, useState } from "react";
import styles from "./bubble-three.module.css";
import { useFrameLoop } from "./loop/use-frame-loop";
import { Controls } from "./panels/controls";
import { useHiddenUi } from "./panels/hidden-ui"; // X: 화면의 컨트롤 숨김
import { OPENING_PRESET } from "./presets";
import { Raft } from "./raft/raft";
import { OPENING } from "./state/opening";
import { useSettings } from "./state/use-settings";
import { useTouchSound } from "./sound/use-touch-sound";
import { useFieldPointer } from "./ui/use-field-pointer";

const DESCRIPTION =
  "A living web of pages ranked by PageRank, shown as a raft of foam performing the power iteration. Every page is a bubble as large as its displayed rank, pressed against its neighbours; along every link, each on its own rhythm, a small bubble of rank buds off its source, squeezes between the others and coalesces into the bubble it feeds, so the display converges to PageRank and settles again whenever the web changes. Tap empty space to add a page; drag from one page to another to add a link or let it fade; drag from a page to empty space to create a page it links to; tap between two pages to let their link fade; tap a page to highlight its links. Press N to add a page linked from the leader, Escape to clear focus.";

/** `setup`: the member of the first preset family (presets/families.ts) to open on. */
export default function SimulationFour({ setup = OPENING_PRESET }: { setup?: number } = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fishCanvasRef = useRef<HTMLCanvasElement>(null);
  const [raft] = useState(() => new Raft({ pages: OPENING.pages, groups: OPENING.groups, damping: OPENING.damping }));
  const settings = useSettings(raft, setup);
  const { system, visual, sound, mode } = settings.state;
  const touchSound = useTouchSound(sound);
  const { loopRef, summary, frameCost, labMorph } = useFrameLoop(raft, { raft: canvasRef, fish: fishCanvasRef }, settings.settingsRef, touchSound.playing);
  const uiHidden = useHiddenUi();
  const strokes = system.arrivals >= 0.5;
  const pointer = useFieldPointer({
    raft,
    loopRef,
    mode,
    strokes,
    onLabTap: () => settings.set.lab((current) => ({ ...current, step: current.step + 1 })),
  });

  return (
    // The page behind the canvases is the ground's colour too, so a frame the canvas has not drawn yet (load, resize) is never another colour.
    <main className={styles.page} style={{ background: `rgb(${visual.background.map((value) => Math.round(value * 255)).join(",")})` }}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        data-placing={mode === "spread" || (mode === "raft" && strokes) || undefined}
        role="application"
        tabIndex={0}
        aria-describedby="bubble-three-summary"
        data-frame-cost={frameCost || undefined}
        aria-label={DESCRIPTION}
        {...pointer}
      />
      <canvas ref={fishCanvasRef} className={styles.fish} aria-hidden="true" hidden={mode === "lab"} />
      <p id="bubble-three-summary" className={styles.screenReaderOnly}>
        {summary}
      </p>
      <Controls settings={settings} touchSound={touchSound} labMorph={labMorph} hidden={uiHidden} />
    </main>
  );
}
