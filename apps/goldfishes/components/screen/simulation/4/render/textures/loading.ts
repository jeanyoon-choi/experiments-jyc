// What the fetched textures share: how many are asked for and not yet in, and whether the renderer is gone
// (an arrival after that is dropped).

export type Loading = { pending: number; disposed: boolean };

export const createLoading = (): Loading => ({ pending: 0, disposed: false });
