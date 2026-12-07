// The frame loop's life in React: started once the canvases are there, ended with them, and what it reports back to
// the page (the screen reader's summary, the frame's cost under ?measure, the 랩's morph). The loop itself is
// frame-loop.ts and knows nothing of React.

import { useEffect, useRef, useState, type RefObject } from "react";
import { BubbleFeed, FEED_ENABLED } from "../link/feed"; // 연결
import type { Raft } from "../raft/raft";
import { startFrameLoop } from "./frame-loop";
import type { FrameLoop, LoopHooks, LoopSettings } from "./types";

type Canvases = { raft: RefObject<HTMLCanvasElement | null>; fish: RefObject<HTMLCanvasElement | null> };

export function useFrameLoop(raft: Raft, canvases: Canvases, settings: { readonly current: LoopSettings }, sound: LoopHooks["sound"]) {
  const loopRef = useRef<FrameLoop | null>(null);
  const [summary, setSummary] = useState("");
  const [frameCost, setFrameCost] = useState("");
  const [labMorph, setLabMorph] = useState({ from: "heart", to: "heart" });

  // 연결: the goldfish's contacts go to socket feed/1 for pc/mobiles (`?feed=0` off).
  const feedRef = useRef<BubbleFeed | null>(null);
  useEffect(() => {
    if (!FEED_ENABLED) return;
    const feed = new BubbleFeed();
    feedRef.current = feed;
    return () => {
      feedRef.current = null;
      feed.close();
    };
  }, []);

  const { raft: raftCanvas, fish: fishCanvas } = canvases;
  useEffect(() => {
    if (!raftCanvas.current) return;
    const loop = startFrameLoop(raft, raftCanvas.current, fishCanvas.current, settings, {
      sound,
      summary: setSummary,
      frameCost: setFrameCost,
      labMorph: (from, to) => setLabMorph({ from, to }),
      feed: () => feedRef.current,
    });
    loopRef.current = loop;
    return () => {
      loopRef.current = null;
      loop?.dispose();
    };
  }, [raft, raftCanvas, fishCanvas, settings, sound]);

  return { loopRef, summary, frameCost, labMorph };
}
