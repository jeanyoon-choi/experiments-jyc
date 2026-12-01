"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { LINES } from "./lyrics";
import { createMusic } from "./music";
import { createTree, faceOf } from "./scene";
import { Icon } from "./reels/glyph";
import { compactCount, reelOf } from "./reels/feed";
import { CommentsSheet, ShareSheet, type Posted } from "./reels/panels";
import s from "./reels/reels.module.css";
import styles from "./screen.module.css";

const SHUT = { open: 0, round: 0 };

export default function ChristmasTreeReels() {
  const mount = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const music = useRef<ReturnType<typeof createMusic> | null>(null);
  // The intro stands before everything else; a tap anywhere on it enters and starts the music.
  const [entered, setEntered] = useState(false);
  /** The reel the feed rests on. */
  const [live, setLive] = useState(0);
  const [liked, setLiked] = useState<number[]>([]);
  const [reposted, setReposted] = useState<number[]>([]);
  // the sheets over the rail: comments and share, for the reel they were opened on
  const [sheet, setSheet] = useState<{ kind: "comments" | "share"; reel: number } | null>(null);
  const [posted, setPosted] = useState<Record<number, Posted[]>>({});
  const [likedComments, setLikedComments] = useState<string[]>([]);
  const [shared, setShared] = useState<Record<number, number>>({});
  const [notice, setNotice] = useState("");
  /** The line of the words now sung (lyrics.ts), −1 before the first. */
  const [line, setLine] = useState(-1);

  useEffect(() => {
    const scene = createTree(mount.current!, host.current!, track.current!, {
      // synchronous: the pages round the new reel exist before the track moves on
      onLive: (reel) => flushSync(() => setLive(reel)),
      mouth: () => music.current?.mouth() ?? SHUT,
    });
    return () => scene.dispose();
  }, []);

  useEffect(() => {
    // the music stops with the page and comes back with it
    const onVisibility = () => {
      if (document.hidden) music.current?.pause();
      else music.current?.resume();
    };
    const onPageHide = () => music.current?.pause();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      music.current?.close();
      music.current = null;
    };
  }, []);

  useEffect(() => {
    if (!entered || LINES.length === 0) return;
    const timer = window.setInterval(() => setLine(music.current?.line() ?? -1), 80);
    return () => window.clearInterval(timer);
  }, [entered]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 1800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const enter = () => {
    setEntered(true);
    // made and started inside the tap, which is what lets a mobile browser play it
    music.current ??= createMusic();
    music.current.start();
  };

  const toggle = <T,>(n: T, set: (update: (list: T[]) => T[]) => void) => set((list) => (list.includes(n) ? list.filter((x) => x !== n) : [...list, n]));

  return (
    <main className={s.page}>
      <div ref={mount} className={s.tree} role="img" aria-label={`${faceOf(live).name}의 입체 얼굴로만 이루어진 크리스마스 트리. 옆으로 끌면 돌아가고, 위아래로 넘기면 얼굴이 다음 사람으로 변합니다`} />
      <div ref={host} className={s.scroller}>
        <div ref={track} className={s.track}>
          {[live - 2, live - 1, live, live + 1, live + 2].filter((n) => n >= 0).map((n) => {
            const reel = reelOf(n);
            const isLiked = liked.includes(n);
            const isReposted = reposted.includes(n);
            return (
              <section key={n} className={s.reel} style={{ top: `${n * 100}%` }}>
                <div className={s.side}>
                  <button aria-label={isLiked ? "Unlike reel" : "Like reel"} aria-pressed={isLiked} className={isLiked ? s.liked : ""} onClick={() => toggle(n, setLiked)}>
                    <Icon name="heart" size={28} filled={isLiked} />
                    <small>{compactCount(reel.likes + Number(isLiked))}</small>
                  </button>
                  <button aria-label="View reel comments" onClick={() => setSheet({ kind: "comments", reel: n })}>
                    <Icon name="message" size={28} />
                    <small>{compactCount(reel.comments + (posted[n]?.length ?? 0))}</small>
                  </button>
                  <button aria-label={isReposted ? "Undo repost" : "Repost"} aria-pressed={isReposted} onClick={() => toggle(n, setReposted)}>
                    <Icon name="repost" size={28} filled={isReposted} />
                    <small>{compactCount(reel.reposts + Number(isReposted))}</small>
                  </button>
                  <button aria-label="Share reel" onClick={() => setSheet({ kind: "share", reel: n })}>
                    <Icon name="send" size={28} />
                    <small>{compactCount(reel.shares + (shared[n] ?? 0))}</small>
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      </div>
      {line >= 0 && <p className={s.caption}>{LINES[line]}</p>}
      {!entered && (
        // A tap anywhere on the intro enters; the arrow is the same tap for a keyboard.
        <div className={styles.intro} onClick={enter}>
          <div className={styles.introBody}>
            <h1>Trump Christmas</h1>
            <button type="button" aria-label="들어가기">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" />
              </svg>
            </button>
          </div>
          <a className={styles.credit} href="https://jeanyoon.ch/oi" target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}>jeanyoon.ch/oi</a>
        </div>
      )}
      {sheet?.kind === "comments" && (
        <CommentsSheet
          reel={sheet.reel}
          head={faceOf(sheet.reel).id}
          posted={posted[sheet.reel] ?? []}
          liked={likedComments}
          onLike={(id) => toggle(id, setLikedComments)}
          onPost={(body) => setPosted((all) => ({ ...all, [sheet.reel]: [{ id: `${sheet.reel}-me-${all[sheet.reel]?.length ?? 0}`, body }, ...(all[sheet.reel] ?? [])] }))}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet?.kind === "share" && (
        <ShareSheet
          onShared={(text) => {
            setShared((all) => ({ ...all, [sheet.reel]: (all[sheet.reel] ?? 0) + 1 }));
            if (text) setNotice(text);
            setSheet(null);
          }}
          onFailed={setNotice}
          onClose={() => setSheet(null)}
        />
      )}
      {notice && <div className={s.toast} role="status">{notice}</div>}
    </main>
  );
}
