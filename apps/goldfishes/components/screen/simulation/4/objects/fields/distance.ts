// The distance transform the outlines' signed distances are made with (surface-field.ts, catalogue/relief.ts).

/** Squared distance transform along one line (Felzenszwalb & Huttenlocher): `f` in, `d` out. */
function transformLine(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q += 1) {
    if (f[q] === Infinity) continue;
    if (f[v[0]!] === Infinity) {
      v[0] = q;
      continue;
    }
    let s = (f[q]! + q * q - (f[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!);
    while (s <= z[k]!) {
      k -= 1;
      s = (f[q]! + q * q - (f[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!);
    }
    k += 1;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  if (f[v[0]!] === Infinity) {
    d.fill(Infinity, 0, n);
    return;
  }
  k = 0;
  for (let q = 0; q < n; q += 1) {
    while (z[k + 1]! < q) k += 1;
    d[q] = (q - v[k]!) ** 2 + f[v[k]!]!;
  }
}

/** Per texel, the squared distance (texels) to the nearest texel where `target` holds. */
export function distanceTo(target: (at: number) => boolean, size: number) {
  const grid = new Float64Array(size * size);
  for (let at = 0; at < grid.length; at += 1) grid[at] = target(at) ? 0 : Infinity;
  const f = new Float64Array(size);
  const d = new Float64Array(size);
  const v = new Int32Array(size);
  const z = new Float64Array(size + 1);
  for (let x = 0; x < size; x += 1) {
    for (let y = 0; y < size; y += 1) f[y] = grid[y * size + x]!;
    transformLine(f, size, d, v, z);
    for (let y = 0; y < size; y += 1) grid[y * size + x] = d[y]!;
  }
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) f[x] = grid[y * size + x]!;
    transformLine(f, size, d, v, z);
    for (let x = 0; x < size; x += 1) grid[y * size + x] = d[x]!;
  }
  return grid;
}
