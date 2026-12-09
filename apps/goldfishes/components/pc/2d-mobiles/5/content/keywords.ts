// The keywords this pc version knows content for: one for each of v4's
// pictures (content/events.ts), its domain as its set. Used as the demo
// screen's vocabulary; a live screen announces its own, which wins. A keyword
// this list lacks is still shown under its own label, with one of these
// pictures and its event (content/events.ts `eventFor`).

import type { FeedKeyword } from "@/socket/experiments/feed/1/client";
import { ALL_EVENTS } from "./events";

export const KEYWORDS: FeedKeyword[] = ALL_EVENTS.map((event) => ({ id: event.keyword, label: event.label, set: event.set }));
