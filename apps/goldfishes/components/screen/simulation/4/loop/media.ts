// 2D 이미지 (render/materials/media.ts): which picture each bubble holds and where that picture lies, from the
// model. A bubble's picture is its face's (rules/bubbles.ts): the same face, the same picture. So pictures move as
// faces do — a bubble that changes takes the picture of the neighbour that sends it the most, a stroke's bubbles
// hold one picture, and a portion under way carries the picture of the bubble it left. Nothing here decides a
// change; it only notices one, and remembers where it came from and when, so the shader can let the new picture
// flood in from that side.
//
// 흐름 버블: a portion keeps the picture of the bubble it left all its way; it does not take the pictures of the
// bubbles it passes over (simulation/docs/3.md).
//
// 놓는 방식 → 같은 유행 무리에 한 장: where a picture lies. Bubbles that hold the same picture and are *near* one
// another (their centres within NEAR times their radii's sum, touching or not) are one group, and one copy of the
// picture lies over the group — its middle theirs by area, as large as reaches the furthest of them (COVER 1: the
// group's whole reach). A bubble with none near holds the picture whole. Touching is not asked for, because it is
// rare (the objects are smaller than their discs, and few neighbours hold the same picture); nor is a group every
// bubble that holds the picture, because those are scattered over the whole raft and the copy would be as large as
// the raft, each bubble showing a patch of colour.
//
// 구역: a bubble that holds its picture alone looks for the groups (two bubbles or more) with a member within ZONE
// times their radii's sum and takes the one of the most area as its zone. The zone's picture, laid where the zone's
// own copy lies, seeps into the bubble from its rim (media.ts); how far is eased, and starts again from nothing when
// the zone's picture is another.
// Nothing here may jump. A zone's picture is never swapped while it shows — the old one seeps out first, and the
// new one is taken only once it is gone; where a group's picture lies follows slowly (EASE: faster, a group that
// gains a bubble lurches).
// Where it lies is eased per bubble, so it slides as a group gains and loses bubbles instead of jumping. The groups
// are found again only every REGROUP frames (they change slowly and the easing covers the steps, and finding them
// is the costly part), and not at all under the other two 놓는 방식.
//
// Written each frame into one texel a bubble, found by the bubble's seed (media/layout.ts), and handed to the
// renderer. Only while the material is in use.

import { dataKeyOf, DATA_LAYERS, DATA_SIDE, FIT_ORIGIN, FIT_STEPS, TILE_COUNT, WHOLE_KEY } from "../render/materials/media/layout.ts";
import type { PictureSet } from "../render/materials/media/pictures";
import { REPLAY } from "./replay.ts";
import { ALL_SETS, setsOf } from "../render/materials/media/pictures.ts";

const MOST = 4096;
const LAYER = DATA_SIDE * DATA_SIDE * 4;
/** Two bubbles holding the same picture are of one group when their centres are within this many times their radii's sum (무리로 묶는 거리). */
const NEAR = 2.2;
/** How much of a group's reach its picture is laid over. */
const COVER = 1;
/** A lone bubble's zone is a group with a member within this many times their radii's sum. */
const ZONE = 3;
/** How fast a zone's picture seeps into a lone bubble, and out of it, a second. */
const SEEP = 1.5;
/** The groups are found again every this many frames. */
const REGROUP = 6;
/** How fast where a bubble's picture lies follows its group, a second. */
const EASE = 1.5;

function hashed(value: number, salt: number) {
  const result = Math.sin(value * 12.9898 + salt * 78.233) * 43_758.5453;
  return result - Math.floor(result);
}

/** The layer of the picture a face is: one of `sets`, then one of its pictures. */
function pictureOf(face: number, sets: readonly PictureSet[], shuffle: number) {
  const chosen = sets[Math.min(sets.length - 1, Math.floor(hashed(face, 3.7 + shuffle) * sets.length))]!;
  return chosen.first + Math.min(chosen.count - 1, Math.floor(hashed(face, 1.3 + shuffle) * chosen.count));
}

/**
 * A layer does not fit a byte (there are more than 256 pictures): what is above its low byte goes, two bits each,
 * into one byte of the third data layer (media/layout.ts) — the picture's, then the one it is leaving's; a zone's
 * picture's after them.
 */
const highOf = (shown: number, leaving: number) => ((shown >> 8) & 3) | (((leaving >> 8) & 3) << 2);

type Emitted = { readonly count: number; readonly pageStart: number; readonly pageOf: Int32Array };

export class MediaFlow {
  /** This opening's deal of pictures to faces (a whole number added to 섞기). */
  private readonly dealt = REPLAY ? 0 : Math.floor(Math.random() * 10_000);
  readonly data = new Uint8Array(LAYER * DATA_LAYERS);
  /** Per page: its picture, the one it is leaving, when the change began, and the direction the new one comes from (0–255). */
  private readonly now = new Int16Array(MOST).fill(-1);
  private readonly before = new Int16Array(MOST).fill(-1);
  private readonly since = new Float64Array(MOST).fill(-1e9);
  private readonly from = new Uint8Array(MOST);
  /** Per page: its group (the smallest page number in it), and where its picture lies (x, y, radius), eased. */
  private readonly group = new Int32Array(MOST);
  private readonly fit = new Float32Array(MOST * 3);
  /** Per page: where its group's picture lies as last found, which `fit` follows. */
  private readonly aim = new Float32Array(MOST * 3);
  /** Per group (by its page number): how many bubbles it has. */
  private readonly members = new Int32Array(MOST);
  /** Per page, 구역: its zone's picture (−1: none yet), whether it has a zone now, how far that has seeped in, where it lies (eased) and as last found. */
  private readonly zone = new Int16Array(MOST).fill(-1);
  private readonly zoned = new Uint8Array(MOST);
  private readonly seep = new Float32Array(MOST);
  private readonly zoneFit = new Float32Array(MOST * 3);
  private readonly zoneAim = new Float32Array(MOST * 3);
  /** The pages that are in a group of two or more, as last found: the only ones a lone bubble looks among. */
  private readonly grouped = new Int32Array(MOST);
  private frames = 0;
  /** Per group (by its page number): the sums its middle is made from (x, y, weight), then the radius that covers it. */
  private readonly sums = new Float64Array(MOST * 4);
  private state: unknown = null;
  private last = -1;
  /** 전체에 한 장: the picture that holds the most of the raft now, the one it is leaving, since when, from where. */
  private readonly area = new Float64Array(TILE_COUNT);
  private whole = -1;
  private wholeBefore = -1;
  private wholeSince = -1e9;
  private wholeFrom = 0;

  private root(page: number) {
    const group = this.group;
    let top = page;
    while (group[top] !== top) top = group[top]!;
    while (group[page] !== top) {
      const next = group[page]!;
      group[page] = top;
      page = next;
    }
    return top;
  }

  /**
   * `faceOf`: a page's face; `senderOf`: the page that sends it the most (−1: none), asked only when a page's picture
   * has just changed; `bubbles`: the frame's bubbles (x y radius seed), portions first.
   */
  step(
    time: number,
    state: unknown,
    emitted: Emitted,
    bubbles: Float32Array,
    faceOf: (page: number) => number,
    senderOf: (page: number) => number,
    settings: { mediaVersion?: number; mediaSets?: number; mediaFlood?: number; mediaSeed?: number; mediaSpan?: number; mediaSeep?: number; mediaNear?: number },
  ) {
    const { data, now, before, since, from, group, fit, aim, sums, members, zone, zoned, seep, zoneFit, zoneAim, grouped } = this;
    const pages = Math.min(MOST, emitted.count - emitted.pageStart);
    const first = emitted.pageStart * 4;
    const fresh = state !== this.state;
    if (fresh) {
      this.state = state;
      now.fill(-1);
      since.fill(-1e9);
      zone.fill(-1);
      seep.fill(0);
      this.whole = -1;
    }
    const seconds = this.last < 0 || fresh ? 1 : Math.min(0.25, Math.max(0, time - this.last));
    this.last = time;
    const sets = setsOf(Math.round(settings.mediaVersion ?? 0), Math.round(settings.mediaSets ?? ALL_SETS));
    const flood = Math.max(0, settings.mediaFlood ?? 0);
    // Which picture a face takes is dealt anew each time the page is opened (`dealt`): the route opens on the same
    // seed, so the same faces lead every time, and without this the same few pictures would always be the ones seen.
    const shuffle = Math.round(settings.mediaSeed ?? 0) + this.dealt;
    for (let page = 0; page < pages; page += 1) {
      const picture = pictureOf(faceOf(page), sets, shuffle);
      if (picture === now[page]) continue;
      // Its first picture is simply there; a later one comes in from where its sender is (or from anywhere).
      if (now[page]! >= 0) {
        // A change on top of one still under way starts from whichever picture covers more of it now.
        const done = flood > 0 ? (time - since[page]!) / flood : 1;
        before[page] = done >= 0.5 ? now[page]! : before[page]!;
        since[page] = time;
        const sender = senderOf(page);
        const angle =
          sender >= 0 && sender < pages
            ? Math.atan2(bubbles[first + sender * 4 + 1]! - bubbles[first + page * 4 + 1]!, bubbles[first + sender * 4]! - bubbles[first + page * 4]!)
            : hashed(page + time, 5.1) * Math.PI * 2;
        from[page] = Math.round((((angle / (Math.PI * 2)) % 1) + 1) % 1 * 255);
      } else {
        before[page] = picture;
      }
      now[page] = picture;
    }

    // The groups: bubbles near one another that hold the same picture. Only under 같은 유행 무리에 한 장, and only
    // every few frames.
    const span = Math.round(settings.mediaSpan ?? 0);
    // 구역 at 0 costs nothing: no zone is looked for and its two layers are not written (nor sent: frame-loop.ts).
    const seeps = (settings.mediaSeep ?? 0) > 0;
    const near = Math.max(1, settings.mediaNear ?? NEAR);
    if (span === 1) {
      if (fresh || this.frames % REGROUP === 0) {
        for (let page = 0; page < pages; page += 1) group[page] = page;
        for (let a = 0; a < pages; a += 1) {
          const picture = now[a]!;
          const ax = bubbles[first + a * 4]!;
          const ay = bubbles[first + a * 4 + 1]!;
          const ar = bubbles[first + a * 4 + 2]!;
          for (let b = a + 1; b < pages; b += 1) {
            if (now[b] !== picture) continue;
            const reach = (ar + bubbles[first + b * 4 + 2]!) * near;
            const dx = bubbles[first + b * 4]! - ax;
            if (dx > reach || dx < -reach) continue;
            const dy = bubbles[first + b * 4 + 1]! - ay;
            if (dx * dx + dy * dy > reach * reach) continue;
            const ra = this.root(a);
            const rb = this.root(b);
            if (ra !== rb) group[Math.max(ra, rb)] = Math.min(ra, rb);
          }
        }
        // A group's middle (by area) and how far its furthest bubble reaches.
        sums.fill(0, 0, pages * 4);
        members.fill(0, 0, pages);
        for (let page = 0; page < pages; page += 1) {
          const top = this.root(page);
          members[top] = members[top]! + 1;
          const at = top * 4;
          const r = bubbles[first + page * 4 + 2]!;
          const weight = r * r;
          sums[at] = sums[at]! + bubbles[first + page * 4]! * weight;
          sums[at + 1] = sums[at + 1]! + bubbles[first + page * 4 + 1]! * weight;
          sums[at + 2] = sums[at + 2]! + weight;
        }
        for (let page = 0; page < pages; page += 1) {
          const at = group[page]! * 4;
          const weight = Math.max(sums[at + 2]!, 1e-6);
          const far = Math.hypot(bubbles[first + page * 4]! - sums[at]! / weight, bubbles[first + page * 4 + 1]! - sums[at + 1]! / weight) + bubbles[first + page * 4 + 2]!;
          if (far > sums[at + 3]!) sums[at + 3] = far;
        }
        for (let page = 0; page < pages; page += 1) {
          const at = group[page]! * 4;
          const weight = Math.max(sums[at + 2]!, 1e-6);
          const own = bubbles[first + page * 4 + 2]!;
          aim[page * 3] = sums[at]! / weight;
          aim[page * 3 + 1] = sums[at + 1]! / weight;
          // Cut to COVER of the group's reach; a bubble alone keeps its whole disc.
          aim[page * 3 + 2] = Math.max(own, sums[at + 3]! * (sums[at + 3]! > own * 1.01 ? COVER : 1));
        }
        // 구역: a bubble alone takes the group of the most area among those with a member near it.
        let groupedCount = 0;
        if (seeps) for (let page = 0; page < pages; page += 1) if (members[group[page]!]! >= 2) grouped[groupedCount++] = page;
        for (let a = 0; a < pages; a += 1) {
          zoned[a] = 0;
          if (groupedCount === 0 || members[group[a]!]! !== 1) continue;
          const ax = bubbles[first + a * 4]!;
          const ay = bubbles[first + a * 4 + 1]!;
          const ar = bubbles[first + a * 4 + 2]!;
          let best = -1;
          let most = 0;
          for (let index = 0; index < groupedCount; index += 1) {
            const b = grouped[index]!;
            const top = group[b]!;
            if (sums[top * 4 + 2]! <= most) continue;
            const reach = (ar + bubbles[first + b * 4 + 2]!) * Math.max(ZONE, near);
            const dx = bubbles[first + b * 4]! - ax;
            if (dx > reach || dx < -reach) continue;
            const dy = bubbles[first + b * 4 + 1]! - ay;
            if (dx * dx + dy * dy > reach * reach) continue;
            best = b;
            most = sums[top * 4 + 2]!;
          }
          if (best < 0) continue;
          // Another picture than the one showing: that one seeps out first (zoned stays 0), and this is taken once
          // it is gone.
          if (zone[a] !== now[best] && zone[a]! >= 0 && seep[a]! > 0.02) continue;
          zoned[a] = 1;
          const top = group[best]! * 4;
          const weight = Math.max(sums[top + 2]!, 1e-6);
          zoneAim[a * 3] = sums[top]! / weight;
          zoneAim[a * 3 + 1] = sums[top + 1]! / weight;
          zoneAim[a * 3 + 2] = sums[top + 3]! * COVER;
          if (zone[a] !== now[best]) {
            // Nothing of the last one shows now: this one starts from nothing, where it lies.
            zone[a] = now[best]!;
            seep[a] = 0;
            zoneFit[a * 3] = zoneAim[a * 3]!;
            zoneFit[a * 3 + 1] = zoneAim[a * 3 + 1]!;
            zoneFit[a * 3 + 2] = zoneAim[a * 3 + 2]!;
          }
        }
      }
      this.frames += 1;
      const ease = fresh ? 1 : 1 - Math.exp(-seconds * EASE);
      for (let page = 0; page < pages; page += 1) {
        const known = fit[page * 3 + 2]! > 0 ? ease : 1;
        fit[page * 3] = fit[page * 3]! + (aim[page * 3]! - fit[page * 3]!) * known;
        fit[page * 3 + 1] = fit[page * 3 + 1]! + (aim[page * 3 + 1]! - fit[page * 3 + 1]!) * known;
        fit[page * 3 + 2] = fit[page * 3 + 2]! + (aim[page * 3 + 2]! - fit[page * 3 + 2]!) * known;
      }
      const seeping = fresh ? 1 : 1 - Math.exp(-seconds * SEEP);
      for (let page = 0; seeps && page < pages; page += 1) {
        seep[page] = seep[page]! + (zoned[page]! - seep[page]!) * seeping;
        if (zone[page]! < 0) continue;
        zoneFit[page * 3] = zoneFit[page * 3]! + (zoneAim[page * 3]! - zoneFit[page * 3]!) * ease;
        zoneFit[page * 3 + 1] = zoneFit[page * 3 + 1]! + (zoneAim[page * 3 + 1]! - zoneFit[page * 3 + 1]!) * ease;
        zoneFit[page * 3 + 2] = zoneFit[page * 3 + 2]! + (zoneAim[page * 3 + 2]! - zoneFit[page * 3 + 2]!) * ease;
      }
    } else {
      this.frames = 0;
    }

    // 전체에 한 장: the picture on the most of the raft's area leads. It gives way only to one clearly ahead of it
    // (a fifth more), so two that are level do not trade places every frame; the new one comes in from the side
    // where its bubbles are.
    const area = this.area.fill(0);
    let midX = 0;
    let midY = 0;
    for (let page = 0; page < pages; page += 1) {
      const r = bubbles[first + page * 4 + 2]!;
      area[now[page]!] = area[now[page]!]! + r * r;
      midX += bubbles[first + page * 4]!;
      midY += bubbles[first + page * 4 + 1]!;
    }
    let leader = 0;
    for (let picture = 1; picture < area.length; picture += 1) if (area[picture]! > area[leader]!) leader = picture;
    if (this.whole < 0) {
      this.whole = leader;
      this.wholeBefore = leader;
    } else if (leader !== this.whole && area[leader]! > area[this.whole]! * 1.2) {
      const done = flood > 0 ? (time - this.wholeSince) / flood : 1;
      this.wholeBefore = done >= 0.5 ? this.whole : this.wholeBefore;
      this.wholeSince = time;
      let x = 0;
      let y = 0;
      let count = 0;
      for (let page = 0; page < pages; page += 1) {
        if (now[page] !== leader) continue;
        x += bubbles[first + page * 4]!;
        y += bubbles[first + page * 4 + 1]!;
        count += 1;
      }
      const angle = count > 0 ? Math.atan2(y / count - midY / Math.max(1, pages), x / count - midX / Math.max(1, pages)) : 0;
      this.wholeFrom = Math.round((((angle / (Math.PI * 2)) % 1) + 1) % 1 * 255);
      this.whole = leader;
    }
    {
      const come = flood <= 0 ? 1 : Math.min(1, Math.max(0, (time - this.wholeSince) / flood));
      const at = WHOLE_KEY * 4;
      const leaving = come >= 1 ? this.whole : this.wholeBefore;
      data[at] = this.whole & 255;
      data[at + 1] = leaving & 255;
      data[LAYER * 2 + at + 2] = highOf(this.whole, leaving);
      data[at + 2] = Math.round(come * 255);
      data[at + 3] = this.wholeFrom;
    }

    // Portions first, then pages: where two seeds share a texel, a page keeps it.
    for (let bubble = 0; bubble < emitted.count; bubble += 1) {
      const portion = bubble < emitted.pageStart;
      const page = portion ? emitted.pageOf[bubble]! : bubble - emitted.pageStart;
      if (page < 0 || page >= pages) continue;
      const key = dataKeyOf(bubbles[bubble * 4 + 3]!);
      if (key === WHOLE_KEY) continue;
      const at = key * 4;
      const come = portion || flood <= 0 ? 1 : Math.min(1, Math.max(0, (time - since[page]!) / flood));
      const leaving = come >= 1 ? now[page]! : before[page]!;
      data[at] = now[page]! & 255;
      data[at + 1] = leaving & 255;
      data[LAYER * 2 + at + 2] = highOf(now[page]!, leaving);
      data[at + 2] = Math.round(come * 255);
      data[at + 3] = from[page]!;
      if (span !== 1) continue;
      // Where its picture lies: with its group (a portion: with the bubble it left).
      const x = fit[page * 3]!;
      const y = fit[page * 3 + 1]!;
      const r = fit[page * 3 + 2]!;
      const ex = Math.min(65535, Math.max(0, Math.round((x + FIT_ORIGIN) * FIT_STEPS)));
      const ey = Math.min(65535, Math.max(0, Math.round((y + FIT_ORIGIN) * FIT_STEPS)));
      const er = Math.min(65535, Math.max(0, Math.round(r * FIT_STEPS)));
      data[LAYER + at] = ex >> 8;
      data[LAYER + at + 1] = ex & 255;
      data[LAYER + at + 2] = ey >> 8;
      data[LAYER + at + 3] = ey & 255;
      data[LAYER * 2 + at] = er >> 8;
      data[LAYER * 2 + at + 1] = er & 255;
      if (!seeps) continue;
      // 구역: its zone's picture, where that lies, and how far it has seeped in.
      const within = zone[page]! < 0 ? 0 : Math.round(Math.min(1, Math.max(0, seep[page]!)) * 255);
      data[LAYER * 4 + at + 3] = within;
      if (within === 0) continue;
      const zx = Math.min(65535, Math.max(0, Math.round((zoneFit[page * 3]! + FIT_ORIGIN) * FIT_STEPS)));
      const zy = Math.min(65535, Math.max(0, Math.round((zoneFit[page * 3 + 1]! + FIT_ORIGIN) * FIT_STEPS)));
      const zr = Math.min(65535, Math.max(0, Math.round(zoneFit[page * 3 + 2]! * FIT_STEPS)));
      data[LAYER * 3 + at] = zx >> 8;
      data[LAYER * 3 + at + 1] = zx & 255;
      data[LAYER * 3 + at + 2] = zy >> 8;
      data[LAYER * 3 + at + 3] = zy & 255;
      data[LAYER * 4 + at] = zr >> 8;
      data[LAYER * 4 + at + 1] = zr & 255;
      data[LAYER * 4 + at + 2] = zone[page]! & 255;
      data[LAYER * 2 + at + 2]! |= (zone[page]! >> 8) << 4;
    }
    return data;
  }
}
