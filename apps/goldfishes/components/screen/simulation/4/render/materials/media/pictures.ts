// 2D 이미지's pictures: the one place they are listed. A picture is a file
//   public/images/pictures/<version>/<set>/<NN>.webp      (NN from 01, two digits; every picture is webp)
// A folder may hold more than one series: 01– the first, 101– the next, 201– … (a set entry with `from`).
// and a set is `count` of them. To add a set: put its files there and add one line below. To add a version: one
// more entry. Everything else (the texture's layers, the panel's chips, which picture a bubble takes) follows.
//
//   v1 — photographs from Wikimedia Commons (archive/pillars; ledgers in archive/media-grid/1/model/*-sources.json).
//   v2 — photographs made with Codex's image tool (docs/harness/image-generation-codex.md; simulation/docs/4.md).
//   v3 — generated cut-ups: a scene everyone knows with its subject swapped (public/images/pictures/v3/all/v3-topics.tsv).
//   v4 — generated charged moments of the same four domains (public/images/pictures/v4/all/v4-topics.tsv).

/** `from`: the number of its first file (1 when left out). A series within a set's folder starts at a hundred: 101, 201 … */
type SetEntry = { readonly id: string; readonly label: string; readonly count: number; readonly from?: number };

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
      { id: "news", label: "뉴스", count: 27 },
      { id: "market", label: "마켓", count: 28 },
      { id: "tech", label: "테크", count: 24 },
      { id: "gossip", label: "가십", count: 28 },
    ],
  },
  {
    id: "v3",
    label: "v3 · 컷업",
    sets: [
      { id: "news", label: "v3 뉴스", count: 20 },
      { id: "market", label: "v3 마켓", count: 20 },
      { id: "tech", label: "v3 테크", count: 19 },
      { id: "gossip", label: "v3 가십", count: 19 },
    ],
  },
  {
    id: "v4",
    label: "v4 · 사건",
    sets: [
      { id: "news", label: "v4 뉴스", count: 15 },
      { id: "market", label: "v4 마켓", count: 18 },
      { id: "tech", label: "v4 테크", count: 19 },
      { id: "gossip", label: "v4 가십", count: 14 },
      // The 100 series: the same four domains with no face in the picture (what an event leaves, what piles up).
      { id: "news", label: "v4 뉴스 100", count: 20, from: 101 },
      { id: "market", label: "v4 마켓 100", count: 20, from: 101 },
      { id: "tech", label: "v4 테크 100", count: 20, from: 101 },
      { id: "gossip", label: "v4 가십 100", count: 19, from: 101 },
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
  Array.from({ length: set.count }, (_, index) => `/images/pictures/${PICTURE_VERSIONS[set.version - 1]!.id}/${set.id}/${String((set.from ?? 1) + index).padStart(2, "0")}.webp`),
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
