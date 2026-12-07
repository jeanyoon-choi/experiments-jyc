// [ and ], and ← and →: the preset before and after, from anywhere but a field being typed in.

import { useEffect, useRef } from "react";

/**
 * Calls `step(-1)` or `step(1)` on the keys. The arrows stay a slider's own only while it was reached by the
 * keyboard (Tab): one last dragged with the pointer keeps the focus without showing it, and its arrows would move
 * the slider and no preset. (:focus-visible does not tell the two apart here: it turns true at the first key
 * pressed.) A list's and a text area's arrows are theirs.
 */
export function usePresetKeys(step: (by: number) => void) {
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    let tabbed = false;
    const onPointer = () => {
      tabbed = false;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab") tabbed = true;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const target = event.target;
      if (target instanceof HTMLInputElement && target.type !== "range") return;
      const slid = target instanceof HTMLInputElement && tabbed;
      const arrows = !(slid || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement);
      if (event.key === "[" || (arrows && event.key === "ArrowLeft")) stepRef.current(-1);
      else if (event.key === "]" || (arrows && event.key === "ArrowRight")) stepRef.current(1);
      else return;
      // An arrow would also scroll a panel that has the pointer's focus.
      if (event.key.startsWith("Arrow")) event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer, true);
    };
  }, []);
}
