// The raft's state, shared by the frame loop and the panels: the model (behind
// its contract, model/world.ts), each
// page's body in the force layout, the drawn centres and radii, and the view.
// Browser-side and React-free; the frame loop advances it, strokes and 전파 add pages to it.
// It holds the state and the order things happen in; what is computed is in
// display.ts (radii, presence, pulling links), layout.ts (the bodies' step), bodies.ts (their start and places),
// views.ts (the centres' targets), transition.ts (a view change), gestures.ts (pages added by hand), sender.ts and
// picking.ts (what is under a point).

import { nearestGroup, pageAnchors, placeBody, rescaleBodies, seedBodies, type Body, type Frame, type Pair } from "./bodies.ts";
import { relaxBodies } from "./layout.ts";
import { PageRankWorld } from "../model/pagerank.ts";
import { DEFAULT_DAMPING, DEFAULT_DIVERSITY, DEFAULT_PAGES, MAX_GROUPS, MAX_PAGES, type RankedWeb } from "../web/model.ts";
import { DEFAULT_GROUPS, DEFAULT_SEED } from "./defaults.ts";
import { followRanks, pullingLinks, radiusFor } from "./display.ts";
import { createPage, lay } from "./gestures.ts";
import { pageAt } from "./picking.ts";
import { senderOf } from "./sender.ts";
import { easeInOut, followTargets, startFrom, transitionProgress, type Transition } from "./transition.ts";
import { LINK_VISIBILITY, viewTargets, type ViewId } from "./views.ts";

export class Raft {
  /** The model: started over where the web is (rebuild), never replaced. The loop reads it only as a `World`. */
  readonly world: PageRankWorld;
  bodies: Body[] = [];
  /** Drawn radius per page, following the displayed rank; also its contact radius in the layout (see layout.ts). */
  readonly radii = new Float64Array(MAX_PAGES);
  /** Drawn centre per page (x, y): the view's target, eased. */
  readonly points = new Float64Array(MAX_PAGES * 2);
  size: Frame = { width: 0, height: 0 };
  /** Seconds since the start, slowed by nothing (view transitions run on it). */
  time = 0;
  view: ViewId = "network";
  linkVisibility = LINK_VISIBILITY.network;
  damping = DEFAULT_DAMPING;
  /** Disconnected groups. Changing it starts the web over. */
  groups = DEFAULT_GROUPS;
  /** How far the groups' sizes and characters spread around the panel's parameters. */
  diversity = DEFAULT_DIVERSITY;
  /** The web's seed; 다시 섞기 draws other groups. */
  seed = DEFAULT_SEED;
  /** A requested page count; the frame loop starts the web over with it. */
  repopulate: number | null = null;
  private transition: Transition | null = null;
  private randomState = 0x9e3779b9;
  private readonly targets = new Float64Array(MAX_PAGES * 2);
  private readonly presence = new Float64Array(MAX_PAGES);
  private readonly groupPoints = new Float64Array(MAX_GROUPS * 2);
  private readonly anchors = new Float64Array(MAX_PAGES * 2);
  /** The links that pull this step, and a pool their entries are reused from. */
  private readonly pulling: Pair[] = [];
  private readonly pullingPool: { from: number; to: number }[] = [];

  /** Presentation-only randomness (layout seeds); never touches the model. */
  readonly random = () => {
    let state = this.randomState;
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    this.randomState = state >>> 0 || 1;
    return this.randomState / 4_294_967_296;
  };

  /** The web it starts with: page count, groups and d. */
  constructor(start: { pages: number; groups: number; damping: number } = { pages: DEFAULT_PAGES, groups: DEFAULT_GROUPS, damping: DEFAULT_DAMPING }) {
    this.groups = start.groups;
    this.damping = start.damping;
    this.world = new PageRankWorld({ pages: start.pages, seed: this.seed, groups: this.groups, diversity: this.diversity, damping: this.damping });
  }

  /** The web itself, for 전파, which reads it as one: the same object as `world.state`. */
  get web(): RankedWeb {
    return this.world.web;
  }

  setDamping(value: number) {
    this.damping = value;
    this.world.setDamping(value);
  }

  /** Takes effect at the next restart. One group is always the default web. */
  setGroups(count: number) {
    this.groups = count;
    if (count === 1) this.seed = DEFAULT_SEED;
  }

  /** Takes effect at the next restart. */
  setDiversity(value: number) {
    this.diversity = value;
  }

  /** 다시 섞기: other groups at the next restart. */
  reshuffle() {
    this.seed = (Math.random() * 4_294_967_296) >>> 0 || 1;
  }

  /** Asks the frame loop to start the web over with `pages` pages. */
  requestRestart(pages: number) {
    this.repopulate = pages;
  }

  /** Starts the web, and the layout, over at the requested page count. */
  rebuild(pages: number) {
    this.repopulate = null;
    this.world.restart({ pages, seed: this.seed, groups: this.groups, diversity: this.diversity, damping: this.damping });
    this.transition = null;
    this.seedPages(this.size);
  }

  /** The field changed size: the first time every page is seeded, afterwards the raft is rescaled. */
  resize(next: Frame) {
    if (this.bodies.length === 0) this.seedPages(next);
    else rescaleBodies(this.bodies, this.size, next);
    this.size = next;
  }

  private seedPages(field: Frame) {
    this.bodies = seedBodies(this.web, field, this.random, this.groupPoints, this.points, this.radii);
  }

  /** Gives page `page` a body and a position at (x, y); it grows in from nothing. */
  placePage(page: number, x: number, y: number) {
    placeBody(this.bodies, this.points, this.radii, page, x, y);
    startFrom(this.transition, page, x, y);
  }

  changeView(next: ViewId) {
    if (next === this.view) return;
    this.transition = {
      from: this.points.slice(0, this.web.size * 2),
      linksFrom: this.linkVisibility,
      startedAt: this.time,
    };
    this.view = next;
  }

  /**
   * One layout step: radii follow the displayed rank `shown`, the bodies relax
   * (`step` is the possibly slowed simulation time), and the drawn centres
   * follow the view, easing through a view change.
   */
  arrange(shown: Float64Array, delta: number, step: number, still: boolean, area: number) {
    const web = this.web;
    const field = this.size;
    const { radii, presence, points, targets } = this;

    followRanks(shown, web.rank, web.size, field, area, delta, radii, presence);
    pullingLinks(web, this.pulling, this.pullingPool);
    if (web.groups > 1) {
      // Each group's gravity pulls toward its own place, so disconnected groups float apart.
      pageAnchors(web, field, this.groupPoints, this.anchors);
      relaxBodies(this.bodies, this.pulling, radii, field, step, presence, this.anchors);
    } else {
      relaxBodies(this.bodies, this.pulling, radii, field, step, presence);
    }

    const view = this.view;
    viewTargets(view, this.bodies, radii, web.rank, web.size, field, targets);
    const transition = this.transition;
    const progress = transitionProgress(transition, this.time, still);
    const eased = easeInOut(progress);
    followTargets(points, targets, web.size * 2, transition, progress, eased, delta);
    const linksFrom = transition?.linksFrom ?? LINK_VISIBILITY[view];
    this.linkVisibility = linksFrom + (LINK_VISIBILITY[view] - linksFrom) * eased;
    if (transition && progress >= 1) this.transition = null;
  }

  /** The page drawn under (x, y), with a little slop; the nearest if several. */
  pageAt(x: number, y: number) {
    return pageAt(this.points, this.radii, this.web.size, x, y);
  }

  /** The group whose raft gathers nearest (x, y). */
  nearestGroup(x: number, y: number) {
    return nearestGroup(this.web.groups, this.size, this.groupPoints, x, y);
  }

  /** Adds a page at (x, y), linked from `linkedFrom` when given; null at the page cap. */
  createPage(x: number, y: number, linkedFrom: number | null) {
    return createPage(this, x, y, linkedFrom);
  }

  /**
   * The bubble that sends `page` the most this beat (the displayed weight its link to `page` carries), or −1: whose
   * disposition and object `page` takes when it changes.
   */
  sender(page: number) {
    return senderOf(this.world, page);
  }

  /**
   * A stroke's bubble at (x, y), linked from `linkedFrom` (the stroke's last) when given. It comes in `shares` fair
   * shares large, taken evenly from the rest, with `quality` as its appeal. At the cap it takes the smallest bubble's
   * place, so a stroke always lands.
   */
  lay(x: number, y: number, linkedFrom: number | null, shares: number, quality: number) {
    return lay(this, x, y, linkedFrom, shares, quality);
  }
}
