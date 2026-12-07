// 2D 이미지's pictures: the one place they are listed. A picture is a file
//   public/images/pictures/<version>/<set>/<NN>.webp      (NN from 01, two digits; every picture is webp)
// and a set is `count` of them. To add a set: put its files there and add one line below. To add a version: one
// more entry. Everything else (the texture's layers, the panel's chips, which picture a bubble takes) follows.
//
//   v1 — photographs from Wikimedia Commons (archive/pillars; ledgers in archive/media-grid/1/model/*-sources.json).
//   v2 — photographs made with Codex's image tool (docs/harness/image-generation-codex.md; simulation/docs/4.md).

type SetEntry = { readonly id: string; readonly label: string; readonly count: number };

export const PICTURE_VERSIONS = [
  {
    id: "v1",
    label: "v1 · 사진",
    sets: [
      { id: "cats", label: "고양이", count: 20 },
      { id: "kisses", label: "키스", count: 62 },
      { id: "politicians", label: "정치인", count: 60 },
    ],
  },
  {
    id: "v2",
    label: "v2 · 생성",
    sets: [
      { id: "news", label: "속보", count: 4 },
      { id: "market", label: "시세", count: 4 },
      { id: "tech", label: "테크", count: 4 },
      { id: "desire", label: "욕망", count: 4 },
    ],
  },
] as const satisfies readonly { id: string; label: string; sets: readonly SetEntry[] }[];

/** A set as the loop and the panel use it: its version (1 from the first), its bit in `mediaSets`, its first layer. */
export type PictureSet = SetEntry & { readonly version: number; readonly bit: number; readonly first: number };

export const PICTURE_SETS: readonly PictureSet[] = (() => {
  const sets: PictureSet[] = [];
  let first = 0;
  PICTURE_VERSIONS.forEach((version, index) => {
    for (const set of version.sets) {
      sets.push({ ...set, version: index + 1, bit: 1 << sets.length, first });
      first += set.count;
    }
  });
  return sets;
})();

/** Every picture's path, in layer order. */
export const PICTURES: readonly string[] = PICTURE_SETS.flatMap((set) =>
  Array.from({ length: set.count }, (_, index) => `/images/pictures/${PICTURE_VERSIONS[set.version - 1]!.id}/${set.id}/${String(index + 1).padStart(2, "0")}.webp`),
);

export const TILE_COUNT = PICTURES.length;

/** 그림 (mediaVersion): 0 every version, then each version. */
export const MEDIA_VERSIONS = [{ value: 0, label: "모두" }, ...PICTURE_VERSIONS.map((version, index) => ({ value: index + 1, label: version.label }))];

/** Every set chosen (mediaSets). */
export const ALL_SETS = PICTURE_SETS.reduce((mask, set) => mask | set.bit, 0);

/** The sets pictures are taken from: the version's (0: every version's) that are chosen; none chosen is all of the version's. */
export function setsOf(version: number, mask: number): readonly PictureSet[] {
  const inVersion = PICTURE_SETS.filter((set) => version === 0 || set.version === version);
  const chosen = inVersion.filter((set) => (mask & set.bit) !== 0);
  return chosen.length > 0 ? chosen : inVersion.length > 0 ? inVersion : PICTURE_SETS;
}
