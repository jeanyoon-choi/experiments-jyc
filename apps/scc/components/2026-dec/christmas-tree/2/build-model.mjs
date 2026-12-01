// Builds the relief heads on one mesh: node components/2026-dec/christmas-tree/2/build-model.mjs  (from apps/scc)
//
// /1's builder gave each head its own points and triangles, so one could only replace another. Here
// the three share every point and every triangle; only where a point lies, and what it shows of its
// own photograph, differs from head to head. A head can then turn into another: each point travels
// to its place on the next, eye to eye, nostril to nostril, crown to crown.
//
// faces/<name>.json is what was measured once from each cut-out (see ../1/build-model.mjs): MediaPipe's
// 468 face points (`pts`, z smaller = nearer), its mesh edges (`tess`), the silhouette as 96 points
// on rays 3.75° apart from `centre` (`outline`).
//
// What corresponds:
//   - a landmark, to the same landmark; only those every head shows from its front are kept;
//   - a silhouette point, to the one on the same ray;
//   - the points over hair, ear and neck, and those of the back: laid out once on the mean of the
//     three heads, then carried to each head inside the triangle of landmarks and silhouette points
//     they fall in.
// The triangles are made once, on the mean. Depth is each head's own, by /1's rules.
//
// Each head also sings. `jaws` holds, for each of its points, three numbers: y and z are how far the
// point moves when the mouth is wide open (the lower lip and chin drop, the upper lip lifts a little);
// x is how far it moves toward the middle of the mouth when the lips are rounded to an O (and away
// from it, taken negative, when they are spread). `inner`, the same for all three heads, marks the
// ring of the inner lip, which the opening lies inside.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
const FACES = ["zuckerberg", "kim", "trump", "musk"];
const OUT = path.resolve(here, "../../../../public/3d/christmas-tree/morph.json");

const FILL_STEP = 30; // px between the points added over hair, ear and neck
const CLEAR = 15; // px a filler keeps from any landmark or the silhouette
const RIM_BACK = 0.3; // how far behind the front of the face the silhouette lies at most, of the face's width
const RIM_FALL = 0.6; // px the silhouette drops back per px it stands off the nearest landmark
const FACING = 0.5; // a landmark seen more edge-on than this is left to the membrane
const INFLATE = 2.0; // px a free point rises over the mean of its neighbours, each pass
const BACK = 0.48; // how far the back of the head bulges behind the silhouette, of the head's height
const BACK_STEP = 58; // px between the points of the back
const RIM_INSET = 14; // px inside the silhouette that the back takes its colour from
const DEPTH = 0.7; // of the landmarker's own depth
const GAPE = 0.42; // how far the lower lip drops at full voice, of the mouth's width
const LIFT = 0.07; // and the upper lip rises
const PURSE = 0.3; // how far a corner of the mouth comes in for an O, of its distance from the middle
// the landmarker's inner lip: along the upper lip from corner to corner, and back along the lower
const LIP_UPPER = [191, 80, 81, 82, 13, 312, 311, 310, 415];
const LIP_LOWER = [95, 88, 178, 87, 14, 317, 402, 318, 324];
const LIP_CORNERS = [78, 308];

const insideRing = (x, y, ring) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
const ringDistance = (x, y, ring) => {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [ax, ay] = ring[j];
    const [bx, by] = ring[i];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
    best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
  }
  return best;
};

// Delaunay over the plane (Bowyer–Watson), as in /1
function delaunay(list, span) {
  const n = list.length;
  const v = list.map((p) => [p[0], p[1]]);
  const big = 4 * span;
  v.push([-big, -big], [big * 2, -big], [span / 2, big * 2]);
  const circle = (a, b, c) => {
    const [ax, ay] = v[a];
    const [bx, by] = v[b];
    const [cx, cy] = v[c];
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d;
    const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
    return { a, b, c, x: ux, y: uy, r2: (ax - ux) ** 2 + (ay - uy) ** 2 };
  };
  let triangles = [circle(n, n + 1, n + 2)];
  for (let i = 0; i < n; i += 1) {
    const [px, py] = v[i];
    const edges = new Map();
    const kept = [];
    for (const t of triangles) {
      if ((px - t.x) ** 2 + (py - t.y) ** 2 >= t.r2) {
        kept.push(t);
        continue;
      }
      for (const [p, q] of [[t.a, t.b], [t.b, t.c], [t.c, t.a]]) {
        const key = p < q ? `${p},${q}` : `${q},${p}`;
        if (edges.has(key)) edges.delete(key);
        else edges.set(key, [p, q]);
      }
    }
    for (const [p, q] of edges.values()) kept.push(circle(p, q, i));
    triangles = kept;
  }
  return triangles.filter((t) => t.a < n && t.b < n && t.c < n).map((t) => [t.a, t.b, t.c]);
}

// --- each head: which landmarks face the camera (as /1 decides it) -------------------------
function measure(name) {
  const data = JSON.parse(readFileSync(path.join(here, "faces", `${name}.json`), "utf8"));
  const { pts, tess, outline } = data;
  const linked = pts.map(() => new Set());
  for (const [a, b] of tess) {
    linked[a].add(b);
    linked[b].add(a);
  }
  const faceTriangles = [];
  for (let a = 0; a < pts.length; a += 1) for (const b of linked[a]) if (b > a) for (const c of linked[b]) if (c > b && linked[a].has(c)) faceTriangles.push([a, b, c]);
  {
    const byEdge = new Map();
    faceTriangles.forEach((t, index) => {
      for (let k = 0; k < 3; k += 1) {
        const p = t[k];
        const q = t[(k + 1) % 3];
        const key = p < q ? `${p},${q}` : `${q},${p}`;
        if (!byEdge.has(key)) byEdge.set(key, []);
        byEdge.get(key).push(index);
      }
    });
    const runs = (t, p, q) => t.some((value, k) => value === p && t[(k + 1) % 3] === q);
    const seen = new Uint8Array(faceTriangles.length);
    for (let start = 0; start < faceTriangles.length; start += 1) {
      if (seen[start]) continue;
      seen[start] = 1;
      const queue = [start];
      while (queue.length) {
        const t = faceTriangles[queue.pop()];
        for (let k = 0; k < 3; k += 1) {
          const p = t[k];
          const q = t[(k + 1) % 3];
          for (const other of byEdge.get(p < q ? `${p},${q}` : `${q},${p}`)) {
            if (seen[other]) continue;
            seen[other] = 1;
            if (runs(faceTriangles[other], p, q)) faceTriangles[other].reverse();
            queue.push(other);
          }
        }
      }
    }
  }
  const cross = ([a, b, c]) => (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0]);
  const depthOf = (t) => (pts[t[0]][2] + pts[t[1]][2] + pts[t[2]][2]) / 3;
  const nearest = [...faceTriangles].sort((s, t) => depthOf(s) - depthOf(t)).slice(0, 80);
  const hand = Math.sign(nearest.reduce((sum, t) => sum + cross(t), 0));
  const normals = pts.map(() => [0, 0, 0]);
  for (const t of faceTriangles) {
    const [a, b, c] = t.map((i) => pts[i]);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [(u[1] * v[2] - u[2] * v[1]) * hand, (u[2] * v[0] - u[0] * v[2]) * hand, (u[0] * v[1] - u[1] * v[0]) * hand];
    for (const i of t) for (let k = 0; k < 3; k += 1) normals[i][k] += n[k];
  }
  const facing = normals.map((n) => n[2] / (Math.hypot(n[0], n[1], n[2]) || 1));
  const hidden = pts.map(([x, y, z], i) =>
    faceTriangles.some((t) => {
      if (t.includes(i)) return false;
      const [a, b, c] = t.map((j) => pts[j]);
      const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(d) < 1e-6) return false;
      const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d;
      const v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
      if (u < 0 || v < 0 || u + v > 1) return false;
      return u * a[2] + v * b[2] + (1 - u - v) * c[2] < z - 2;
    }),
  );
  const shown = pts.map(([x, y], i) => facing[i] >= FACING && !hidden[i] && insideRing(x, y, outline) && ringDistance(x, y, outline) >= 6);
  return { name, ...data, shown };
}
const heads = FACES.map(measure);

// --- the points every head has: landmarks all three show, then the silhouette ---------------
// The ring of the inner lip is kept whatever the test says: on a shut mouth the upper lip's inner edge
// lies on the lower one's and counts as covered, but that seam is where the mouth opens.
const lipRing = new Set([...LIP_UPPER, ...LIP_LOWER, ...LIP_CORNERS]);
const kept = [];
for (let i = 0; i < 468; i += 1) if (lipRing.has(i) || heads.every((head) => head.shown[i])) kept.push(i);
const RAYS = heads[0].outline.length;
const fixedOf = (head) => [...kept.map((i) => [head.pts[i][0], head.pts[i][1]]), ...head.outline.map(([x, y]) => [x, y])];
const fixed = heads.map(fixedOf);

// the mean head, in px: the three laid over each other by their own width and height
const W = heads.reduce((sum, head) => sum + head.w, 0) / heads.length;
const H = heads.reduce((sum, head) => sum + head.h, 0) / heads.length;
const mean = fixed[0].map((_, i) => [
  (heads.reduce((sum, head, k) => sum + fixed[k][i][0] / head.w, 0) / heads.length) * W,
  (heads.reduce((sum, head, k) => sum + fixed[k][i][1] / head.h, 0) / heads.length) * H,
]);
const meanOutline = mean.slice(kept.length);
const inside = (x, y) => insideRing(x, y, meanOutline);
const centroidInside = (list) => ([a, b, c]) => inside((list[a][0] + list[b][0] + list[c][0]) / 3, (list[a][1] + list[b][1] + list[c][1]) / 3);

// --- carrying a place on the mean to each head ----------------------------------------------
const frame = delaunay(mean, Math.max(W, H)).filter(centroidInside(mean));
const weights = (x, y, [a, b, c], list) => {
  const [ax, ay] = list[a];
  const [bx, by] = list[b];
  const [cx, cy] = list[c];
  const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
  const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d;
  const v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d;
  return [u, v, 1 - u - v];
};
/** The triangle of the frame a place on the mean falls in, and its weights there. */
const locate = (x, y) => {
  let best = null;
  let worst = -Infinity;
  for (const t of frame) {
    const w = weights(x, y, t, mean);
    const low = Math.min(...w);
    if (low > worst) {
      worst = low;
      best = { t, w };
    }
    if (low >= 0) break;
  }
  return best;
};
const carry = ({ t, w }, list) => [0, 1].map((k) => w[0] * list[t[0]][k] + w[1] * list[t[1]][k] + w[2] * list[t[2]][k]);

// --- the free points over hair, ear and neck, on the mean -----------------------------------
const fillers = [];
for (let row = 0, y = FILL_STEP / 2; y < H; y += FILL_STEP * 0.87, row += 1) {
  for (let x = (row % 2 ? FILL_STEP : FILL_STEP / 2); x < W; x += FILL_STEP) {
    if (!inside(x, y) || ringDistance(x, y, meanOutline) < CLEAR) continue;
    if ([...mean, ...fillers].some((p) => Math.hypot(p[0] - x, p[1] - y) < CLEAR)) continue;
    fillers.push([x, y]);
  }
}
const fillerPlaces = fillers.map(([x, y]) => locate(x, y));
const front = [...mean, ...fillers];
const frontTriangles = delaunay(front, Math.max(W, H)).filter(centroidInside(front));

// --- the back, on the mean ------------------------------------------------------------------
const backs = [];
for (let row = 0, y = BACK_STEP / 2; y < H; y += BACK_STEP * 0.87, row += 1) {
  for (let x = (row % 2 ? BACK_STEP : BACK_STEP / 2); x < W; x += BACK_STEP) {
    if (inside(x, y) && ringDistance(x, y, meanOutline) >= BACK_STEP * 0.45) backs.push([x, y]);
  }
}
const backPlaces = backs.map(([x, y]) => locate(x, y));
const backList = [...meanOutline, ...backs];
const firstRim = kept.length; // the silhouette's points follow the landmarks
const backTriangles = delaunay(backList, Math.max(W, H))
  .filter(centroidInside(backList))
  .map((t) => t.map((i) => (i < RAYS ? firstRim + i : front.length + i - RAYS)));

// --- each head on those points --------------------------------------------------------------
const round = (value) => Math.round(value * 10000) / 10000;
const turnOf = (list, [a, b, c]) => (list[b][0] - list[a][0]) * (list[c][1] - list[a][1]) - (list[b][1] - list[a][1]) * (list[c][0] - list[a][0]);
const around = front.map(() => new Set());
for (const [a, b, c] of frontTriangles) {
  around[a].add(b).add(c);
  around[b].add(a).add(c);
  around[c].add(a).add(b);
}

const out = { indices: [], inner: [], faces: {} };
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// wound on the mean so the front faces the viewer once y points up, and the back away from it
const frontWound = frontTriangles.map((t) => (turnOf(front, t) > 0 ? [t[0], t[2], t[1]] : t));
const all = [...front, ...backs];
const backWound = backTriangles.map((t) => (turnOf(all, t) > 0 ? t : [t[0], t[2], t[1]]));
out.indices = [...frontWound.flat(), ...backWound.flat()];

heads.forEach((head, k) => {
  const { w, h, pts, outline, centre } = head;
  // [x, y, z toward the viewer]
  const points = kept.map((i) => [pts[i][0], pts[i][1], -pts[i][2] * DEPTH]);
  const xs = points.map((p) => p[0]);
  const faceWidth = Math.max(...xs) - Math.min(...xs);
  const rim = Math.max(...points.map((p) => p[2])) - faceWidth * RIM_BACK;
  for (const [x, y] of outline) {
    let near = Infinity;
    let depth = rim;
    for (let i = 0; i < kept.length; i += 1) {
      const d = Math.hypot(points[i][0] - x, points[i][1] - y);
      if (d < near) {
        near = d;
        depth = points[i][2];
      }
    }
    points.push([x, y, Math.max(rim, depth - near * RIM_FALL)]);
  }
  const free = points.length;
  for (const place of fillerPlaces) points.push([...carry(place, fixed[k]), rim]);
  // depth of the free points: a membrane, blown out
  for (let pass = 0; pass < 600; pass += 1) {
    for (let i = free; i < points.length; i += 1) {
      if (around[i].size === 0) continue;
      let sum = 0;
      for (const j of around[i]) sum += points[j][2];
      points[i][2] = sum / around[i].size + INFLATE;
    }
  }
  const positions = [];
  const uvs = [];
  for (const [x, y, z] of points) {
    positions.push(round((x - w / 2) / h), round(0.5 - y / h), round((z - rim) / h));
    uvs.push(round(x / w), round(1 - y / h));
  }
  // the back: a dome behind the silhouette, coloured with what the photograph shows just inside its own edge
  const own = backPlaces.map((place) => carry(place, fixed[k]));
  const reach = own.map(([x, y]) => ringDistance(x, y, outline));
  const deepest = Math.max(...reach);
  own.forEach(([x, y], i) => {
    const depth = BACK * h * Math.sqrt(1 - (1 - Math.min(1, reach[i] / deepest)) ** 2);
    positions.push(round((x - w / 2) / h), round(0.5 - y / h), round(-depth / h));
    const ray = Math.round(((Math.atan2(y - centre[1], x - centre[0]) / (Math.PI * 2) + 1) % 1) * RAYS) % RAYS;
    const [ex, ey] = outline[ray];
    const far = Math.hypot(ex - centre[0], ey - centre[1]) || 1;
    const pull = Math.max(0, far - RIM_INSET) / far;
    uvs.push(round((centre[0] + (ex - centre[0]) * pull) / w), round(1 - (centre[1] + (ey - centre[1]) * pull) / h));
  });
  // the mouth: everything under the line of the lips, near the mouth, goes down with the jaw; the
  // silhouette stays where it is, so the head keeps its outline and its back
  const lipY = (pts[13][1] + pts[14][1]) / 2;
  const mouthX = (pts[61][0] + pts[291][0]) / 2;
  const mouthW = Math.abs(pts[291][0] - pts[61][0]);
  const jaws = [];
  points.forEach(([x, y], i) => {
    const landmark = i < kept.length ? kept[i] : -1;
    const onRim = i >= kept.length && i < free;
    const across = Math.abs(x - mouthX) / (mouthW / 2);
    let drop = 0;
    if (onRim || LIP_CORNERS.includes(landmark)) drop = 0;
    else if (LIP_LOWER.includes(landmark)) drop = GAPE * Math.max(0, 1 - across * across);
    else if (LIP_UPPER.includes(landmark)) drop = -LIFT * Math.max(0, 1 - across * across);
    else {
      const side = Math.exp(-(((x - mouthX) / (mouthW * 0.75)) ** 2));
      const edge = Math.min(1, ringDistance(x, y, outline) / (mouthW * 0.3));
      drop = y > lipY ? GAPE * smooth(lipY, lipY + mouthW * 0.12, y) * side * edge : -LIFT * Math.exp(-(((lipY - y) / (mouthW * 0.25)) ** 2)) * side;
    }
    // down the picture is down the head; the jaw swings back a little as it drops
    const near = onRim ? 0 : Math.exp(-(((x - mouthX) / (mouthW * 0.8)) ** 2)) * Math.exp(-(((y - lipY) / (mouthW * 0.5)) ** 2)) * Math.min(1, ringDistance(x, y, outline) / (mouthW * 0.3));
    jaws.push(round((-(x - mouthX) * PURSE * near) / h), round((-drop * mouthW) / h), round((-Math.max(0, drop) * mouthW * 0.25) / h));
  });
  for (let i = 0; i < own.length; i += 1) jaws.push(0, 0, 0);
  if (k === 0) out.inner = [...kept.map((i) => (lipRing.has(i) ? 1 : 0)), ...new Array(points.length - kept.length + own.length).fill(0)];
  out.faces[head.name] = { positions, uvs, jaws };

  // a triangle made on the mean may lie folded over on one head
  const ownAll = [...points, ...own];
  const folded = [...frontTriangles, ...backTriangles].filter((t) => Math.sign(turnOf(ownAll, t)) !== Math.sign(turnOf(all, t))).length;
  console.log(`${head.name}: depth 0…${Math.max(...points.map((p) => (p[2] - rim) / h)).toFixed(3)} of the head's height, ${folded} triangles folded over`);
});

writeFileSync(OUT, JSON.stringify(out));
console.log(`landmarks ${kept.length} of 468 (each head alone shows ${heads.map((head) => head.shown.filter(Boolean).length).join(", ")}), points ${all.length}, triangles ${frontTriangles.length} front + ${backTriangles.length} back`);
