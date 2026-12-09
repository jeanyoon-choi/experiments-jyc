// The main thread's side of painting: one cache of tiles by spec, a pool of
// painting workers, and the atlas they land in. A tile is asked for, painted
// off-thread, uploaded a few per frame (so no frame pays for many), and
// counted while a glass shows it; tiles no glass shows are evicted a whole
// atlas layer at a time, least recently used first. The same spec twice is
// the same tile — the phones repeat each other's content for free.
// pc/2d-mobiles/5: a tile that is a part of the interface comes with its cells
// (filters/cell-map.ts), a second bitmap of the same size painted in the same
// go, so a tile is never on a glass without them. When what the cells read
// changes, the cells alone are painted again, into the place they already have.

import { ColumnAtlas, type Slot } from "../gl/atlas";
import type { Compositor } from "../gl/renderer";
import type { CellMap, CellReading, Hotspot, PaintRequest, PaintResult, Part, TileSpec } from "./types";

export type Tile = {
  key: string;
  spec: TileSpec;
  ready: boolean;
  failed: boolean;
  /** Height in pt (known once painted). */
  h: number;
  slot: Slot | null;
  uv: [number, number, number, number];
  hotspots: Hotspot[];
  refs: number;
  lastUsed: number;
  waiting: ((tile: Tile) => void)[];
  /** Its cells in the atlas (치환), as large as the tile itself; null for a tile with none. */
  cells: Slot | null;
  cellsUv: [number, number, number, number];
  /** What the painter drew, part by part, kept to paint the cells again in another reading. */
  parts: Part[];
  /** The reading its cells were painted in (`readingKey`). */
  read: string;
  /** Painted as 이미지만 paints: its photographs and faces alone. */
  bare: boolean;
};

/** What the cells of a tile read now, or null for a tile with none (filters/sign.ts `readingOf`), and that reading's key. */
export type Reader = { key: string; of(spec: TileSpec): CellReading | null };

const keyOf = (spec: TileSpec) => `${spec.painter}|${spec.w}|${spec.h ?? ""}|${spec.mode}|${spec.lang}|${spec.os ?? ""}|${JSON.stringify(spec.data)}`;

export class Tiles {
  private readonly cache = new Map<string, Tile>();
  private readonly byId = new Map<number, Tile>();
  private readonly workers: Worker[] = [];
  private readonly inflight: number[] = [];
  private readonly queue: { tile: Tile; urgent: boolean }[] = [];
  private readonly arrived: { tile: Tile; pixels: Uint8Array; width: number; height: number; map: CellMap | null }[] = [];
  /** Tiles whose cells are to be painted again, and those painted and waiting to be uploaded. */
  private readonly stale = new Set<Tile>();
  private readonly remapping = new Map<number, { tile: Tile; read: string }>();
  private readonly remapped: { tile: Tile; map: CellMap; read: string }[] = [];
  private reader: Reader = { key: "", of: () => null };
  /** 이미지만: tiles are painted with their photographs and faces alone. */
  private bare = false;
  private readonly redo = new Set<Tile>();
  private readonly redoing = new Map<number, Tile>();
  private readonly redone: { tile: Tile; pixels: Uint8Array; width: number; height: number; map: CellMap | null }[] = [];
  private readonly atlas: ColumnAtlas;
  private nextId = 1;
  private warned = false;
  /** Painted and uploaded since the last `stats()`. */
  private painted = 0;
  private paintMs = 0;
  /** Mean paint ms by painter, for finding the slow ones. */
  readonly byPainter = new Map<string, { n: number; ms: number }>();
  private decodeMs = 0;

  constructor(
    private readonly compositor: Compositor,
    /** Device px per pt. */
    readonly scale: number,
    workers: number,
  ) {
    this.atlas = new ColumnAtlas(compositor.atlasSize, compositor.atlasLayers, Math.ceil(390 * scale));
    for (let index = 0; index < workers; index += 1) {
      const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (event: MessageEvent<PaintResult>) => this.receive(index, event.data);
      this.workers.push(worker);
      this.inflight.push(0);
    }
  }

  request(spec: TileSpec, { urgent = false, onReady }: { urgent?: boolean; onReady?: (tile: Tile) => void } = {}): Tile {
    const key = keyOf(spec);
    let tile = this.cache.get(key);
    if (!tile) {
      tile = { key, spec, ready: false, failed: false, h: spec.h ?? 0, slot: null, uv: [0, 0, 0, 0], hotspots: [], refs: 0, lastUsed: performance.now(), waiting: [], cells: null, cellsUv: [0, 0, 0, 0], parts: [], read: "", bare: false };
      this.cache.set(key, tile);
      this.queue[urgent ? "unshift" : "push"]({ tile, urgent });
      if (!spec.painter.startsWith("main.")) this.dispatch();
    } else if (urgent && !tile.ready) {
      const at = this.queue.findIndex((entry) => entry.tile === tile);
      if (at > 0) this.queue.unshift(...this.queue.splice(at, 1));
    }
    if (onReady) {
      if (tile.ready || tile.failed) onReady(tile);
      else tile.waiting.push(onReady);
    }
    return tile;
  }

  /**
   * What the cells read from now on. Tiles asked for later are painted in it; those already painted have their cells
   * painted again, the ones on a glass first.
   */
  read(reader: Reader) {
    const changed = reader.key !== this.reader.key;
    this.reader = reader;
    if (!changed) return;
    for (const tile of this.cache.values()) if (tile.cells && tile.read !== reader.key) this.stale.add(tile);
    this.dispatch();
  }

  /**
   * 이미지만 on or off. Tiles asked for later are painted so; those already painted are painted again into the place
   * they have, the ones on a glass first.
   */
  strip(bare: boolean) {
    if (bare === this.bare) return;
    this.bare = bare;
    for (const tile of this.cache.values()) if (tile.slot && tile.bare !== bare && !tile.spec.painter.startsWith("main.")) this.redo.add(tile);
    this.dispatch();
  }

  /** Tiles waiting to be painted or uploaded. */
  get backlog() {
    return this.queue.length + this.arrived.length;
  }

  /** Tiles whose cells are still in an earlier reading. */
  get rereading() {
    return this.stale.size + this.remapping.size + this.remapped.length + this.redo.size + this.redoing.size + this.redone.length;
  }

  /** Resolves when the tile can be drawn (or has failed: then it is drawn as nothing). */
  whenReady(tile: Tile) {
    return new Promise<Tile>((resolve) => {
      if (tile.ready || tile.failed) resolve(tile);
      else tile.waiting.push(resolve);
    });
  }

  retain(tile: Tile) {
    tile.refs += 1;
    tile.lastUsed = performance.now();
  }

  release(tile: Tile) {
    tile.refs = Math.max(0, tile.refs - 1);
    tile.lastUsed = performance.now();
  }

  private idlest() {
    let best = 0;
    for (let index = 1; index < this.workers.length; index += 1) if (this.inflight[index]! < this.inflight[best]!) best = index;
    return this.inflight[best]! >= 4 ? -1 : best;
  }

  private dispatch() {
    while (this.queue.length) {
      const best = this.idlest();
      if (best < 0) return;
      const { tile } = this.queue.shift()!;
      const id = this.nextId++;
      this.byId.set(id, tile);
      this.inflight[best]! += 1;
      tile.read = this.reader.key;
      tile.bare = this.bare;
      const request: PaintRequest = { id, spec: tile.spec, scale: this.scale, cells: this.reader.of(tile.spec), bare: this.bare };
      this.workers[best]!.postMessage(request);
    }
    // Then tiles to paint again whole (이미지만 on or off), those on a glass first.
    while (this.redo.size) {
      const best = this.idlest();
      if (best < 0) return;
      let tile: Tile | undefined;
      for (const each of this.redo) {
        tile ??= each;
        if (each.refs > 0) {
          tile = each;
          break;
        }
      }
      this.redo.delete(tile!);
      if (!tile!.slot || tile!.bare === this.bare) continue;
      const id = this.nextId++;
      this.redoing.set(id, tile!);
      this.inflight[best]! += 1;
      tile!.bare = this.bare;
      tile!.read = this.reader.key;
      this.stale.delete(tile!);
      const request: PaintRequest = { id, spec: tile!.spec, scale: this.scale, cells: tile!.cells ? this.reader.of(tile!.spec) : null, bare: this.bare };
      this.workers[best]!.postMessage(request);
    }
    // New tiles first; then cells to paint again, those on a glass before the rest.
    while (this.stale.size) {
      const best = this.idlest();
      if (best < 0) return;
      let tile: Tile | undefined;
      for (const each of this.stale) {
        tile ??= each;
        if (each.refs > 0) {
          tile = each;
          break;
        }
      }
      this.stale.delete(tile!);
      const cells = tile!.cells && tile!.read !== this.reader.key ? this.reader.of(tile!.spec) : null;
      if (!cells) continue;
      const id = this.nextId++;
      this.remapping.set(id, { tile: tile!, read: this.reader.key });
      this.inflight[best]! += 1;
      const request: PaintRequest = { id, remap: { parts: tile!.parts, w: tile!.spec.w, h: tile!.h, cells }, scale: this.scale };
      this.workers[best]!.postMessage(request);
    }
  }

  private receive(worker: number, result: PaintResult) {
    this.inflight[worker]! -= 1;
    if ("remapped" in result) {
      const job = this.remapping.get(result.id);
      this.remapping.delete(result.id);
      if (job) this.remapped.push({ tile: job.tile, map: result.remapped, read: job.read });
      this.dispatch();
      return;
    }
    const again = this.redoing.get(result.id);
    if (again) {
      this.redoing.delete(result.id);
      if ("pixels" in result) this.redone.push({ tile: again, pixels: result.pixels, width: result.width, height: result.height, map: result.map });
      this.dispatch();
      return;
    }
    const tile = this.byId.get(result.id);
    this.byId.delete(result.id);
    if (tile) {
      if ("error" in result) {
        console.warn(`[pc/2d-mobiles/5] paint ${tile.spec.painter}: ${result.error}`);
        tile.failed = true;
        this.settle(tile);
      } else {
        tile.h = result.h;
        this.paintMs += (result.ms - this.paintMs) * 0.05;
        const entry = this.byPainter.get(tile.spec.painter) ?? { n: 0, ms: 0 };
        entry.n += 1;
        entry.ms += (result.ms - entry.ms) / entry.n;
        this.byPainter.set(tile.spec.painter, entry);
        this.decodeMs += (result.decode - this.decodeMs) * 0.05;
        tile.hotspots = result.hotspots;
        tile.parts = result.parts;
        this.arrived.push({ tile, pixels: result.pixels, width: result.width, height: result.height, map: result.map });
      }
    }
    this.dispatch();
  }

  private settle(tile: Tile) {
    const waiting = tile.waiting;
    tile.waiting = [];
    for (const callback of waiting) callback(tile);
  }

  /** Room for a strip of square frames this many px wide. */
  get columnWidth() {
    return this.atlas.columnWidth - this.atlas.pad * 2;
  }

  /** Uploads painted tiles, up to `budget` ms of them; call once a frame, before the phones step. */
  pump(budget = 4) {
    const start = performance.now();
    let uploaded = 0;
    while (this.arrived.length && (uploaded === 0 || performance.now() - start < budget)) {
      const { tile, pixels, width, height, map } = this.arrived[0]!;
      // Taller than the atlas itself: it can never be placed, and must not hold up every tile behind it.
      if (height + 4 > this.compositor.atlasSize) {
        this.arrived.shift();
        console.warn(`[pc/2d-mobiles/5] ${tile.spec.painter} is taller than the atlas (${height} px); not drawn`);
        tile.failed = true;
        this.settle(tile);
        continue;
      }
      const slot = this.allocate(width, height);
      // A tile and its cells are placed together or not at all.
      const cells = slot && map ? this.allocate(map.width, map.height) : null;
      if (!slot || (map && !cells)) {
        if (slot) this.atlas.release(slot);
        if (!this.warned) console.warn("[pc/2d-mobiles/5] atlas full of tiles on glass; waiting");
        this.warned = true;
        return;
      }
      this.arrived.shift();
      this.compositor.upload(slot, pixels);
      const size = this.compositor.atlasSize;
      const uvOf = (place: Slot): [number, number, number, number] => [(place.x + 0.5) / size, (place.y + 0.5) / size, (place.x + place.w - 0.5) / size, (place.y + place.h - 0.5) / size];
      tile.slot = slot;
      tile.uv = uvOf(slot);
      if (cells && map) {
        this.compositor.upload(cells, map.pixels);
        tile.cells = cells;
        tile.cellsUv = uvOf(cells);
        // Painted while the reading changed: its cells are painted again.
        if (tile.read !== this.reader.key) this.stale.add(tile);
      }
      if (tile.bare !== this.bare) this.redo.add(tile);
      tile.ready = true;
      uploaded += 1;
      this.painted += 1;
      this.settle(tile);
    }
    // Cells painted again go where the tile's cells already are: the same size, so nothing moves.
    while (this.remapped.length && (uploaded === 0 || performance.now() - start < budget)) {
      const { tile, map, read } = this.remapped.shift()!;
      uploaded += 1;
      if (!tile.cells || tile.cells.w !== map.width || tile.cells.h !== map.height) continue;
      this.compositor.upload(tile.cells, map.pixels);
      tile.read = read;
      if (read !== this.reader.key) this.stale.add(tile);
    }
    // A tile painted again goes where it already is.
    while (this.redone.length && (uploaded === 0 || performance.now() - start < budget)) {
      const { tile, pixels, width, height, map } = this.redone.shift()!;
      uploaded += 1;
      if (!tile.slot || tile.slot.w !== width || tile.slot.h !== height) continue;
      this.compositor.upload(tile.slot, pixels);
      if (map && tile.cells && tile.cells.w === map.width && tile.cells.h === map.height) this.compositor.upload(tile.cells, map.pixels);
      if (tile.bare !== this.bare) this.redo.add(tile);
      if (tile.cells && tile.read !== this.reader.key) this.stale.add(tile);
    }
    if (this.stale.size || this.redo.size) this.dispatch();
  }

  private allocate(w: number, h: number) {
    let slot = this.atlas.alloc(w, h);
    if (slot) return slot;
    // Full: free the least recently used tiles no glass shows, one by one, until it fits.
    const idle = [...this.cache.values()].filter((tile) => tile.slot && tile.refs === 0).sort((a, b) => a.lastUsed - b.lastUsed);
    for (const tile of idle) {
      this.atlas.release(tile.slot!);
      tile.slot = null;
      if (tile.cells) this.atlas.release(tile.cells);
      tile.cells = null;
      this.stale.delete(tile);
      this.redo.delete(tile);
      tile.ready = false;
      this.cache.delete(tile.key);
      slot = this.atlas.alloc(w, h);
      if (slot) return slot;
    }
    return null;
  }

  /** A tile painted on the main thread (the goldfish strips): premultiplied pixels, `width` × `height`. */
  provide(spec: TileSpec, pixels: Uint8Array, width: number, height: number) {
    const tile = this.request(spec, { onReady: () => {} });
    if (tile.ready) return tile;
    // Not for a worker: take it out of the queue and hand the pixels straight to the upload.
    const at = this.queue.findIndex((entry) => entry.tile === tile);
    if (at >= 0) this.queue.splice(at, 1);
    tile.h = spec.h ?? height / this.scale;
    this.arrived.unshift({ tile, pixels, width, height, map: null });
    return tile;
  }

  stats() {
    const painted = this.painted;
    this.painted = 0;
    let onGlass = 0;
    for (const tile of this.cache.values()) if (tile.refs > 0) onGlass += 1;
    return { cached: this.cache.size, onGlass, queued: this.queue.length + this.arrived.length, rereading: this.rereading, fill: Math.round(this.atlas.fill * 100) / 100, painted, paintMs: Math.round(this.paintMs * 10) / 10, decodeMs: Math.round(this.decodeMs * 10) / 10 };
  }

  /** After a lost context: every tile must be painted again. */
  dispose() {
    for (const worker of this.workers) worker.terminate();
  }
}
