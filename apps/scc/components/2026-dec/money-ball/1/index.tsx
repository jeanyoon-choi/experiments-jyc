"use client";

import { useEffect, useRef, useState } from "react";
import { mount } from "./scene/game";
import type { Mode } from "./scene/game";
import styles from "./screen.module.css";

const TABS: { mode: Mode; label: string }[] = [
  { mode: "table", label: "TABLE" },
  { mode: "diagram", label: "MONEY FLOW" },
];

export default function PoolTwo() {
  const pageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetRef = useRef<HTMLCanvasElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const showRef = useRef<((mode: Mode) => void) | null>(null);
  const [mode, setMode] = useState<Mode>("table");
  // The intro stands before everything else. The tap that leaves it is the gesture the table
  // waits for: the window's own listeners ask for the sensors and open the sound on it.
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const game = mount(pageRef.current!, canvasRef.current!, sheetRef.current!, tabsRef.current!);
    showRef.current = game.show;
    return () => {
      showRef.current = null;
      game.dispose();
    };
  }, []);

  const open = (next: Mode) => {
    setMode(next);
    showRef.current?.(next);
  };

  return (
    <>
      <main ref={pageRef} className={styles.page}>
        <canvas
          ref={canvasRef}
          className={styles.table}
          data-open={mode === "table"}
          role="img"
          aria-label="포켓 없는 당구대"
        />
        <canvas
          ref={sheetRef}
          className={styles.table}
          data-open={mode === "diagram"}
          role="img"
          aria-label="같은 당구대 위의 공들을 회사로, 그 사이 돈의 흐름을 선으로 그린 도면"
        />
        <div ref={tabsRef} className={styles.tabs}>
          {/* A switch let into the wood at the foot of the table: the open view's half is the filled one. */}
          <div className={styles.plate} role="tablist" data-mode={mode} onPointerDown={(event) => event.stopPropagation()}>
            {TABS.map((tab) => (
              <button
                key={tab.mode}
                type="button"
                role="tab"
                aria-selected={mode === tab.mode}
                className={styles.tab}
                onClick={() => open(tab.mode)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </main>
      {!entered && (
        // Beside the table, not in it: a tap here enters and does not tip the table.
        <div className={styles.intro} onClick={() => setEntered(true)}>
          <div className={styles.introBody}>
            <h1>Money Ball</h1>
            <button type="button" aria-label="들어가기">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" />
              </svg>
            </button>
          </div>
          <a
            className={styles.credit}
            href="https://jeanyoon.ch/oi"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            onTouchEnd={(event) => event.stopPropagation()}
          >
            jeanyoon.ch/oi
          </a>
        </div>
      )}
    </>
  );
}
