// An instance's tint: 전파's strain when its page has one, else none.

/** Writes rgb and amount at `at` of `data`: `tints`' (per page, rgb and amount) for `page` when it has any, else none. */
export function writeTint(data: Float32Array, at: number, tints: Float32Array | null, page: number) {
  const from = page * 4;
  const dyed = tints !== null && page >= 0 && tints[from + 3]! > 0;
  data[at] = dyed ? tints[from]! : 0;
  data[at + 1] = dyed ? tints[from + 1]! : 0;
  data[at + 2] = dyed ? tints[from + 2]! : 0;
  data[at + 3] = dyed ? tints[from + 3]! : 0;
}
