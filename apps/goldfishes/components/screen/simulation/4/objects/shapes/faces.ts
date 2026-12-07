// 유명인 얼굴: sixteen faces of the tech industry as 3D
// heads (두상) that roam the raft as the other objects do. Each head is a
// field like every other kind (fields.ts fieldOfHead), drawn in whatever
// material is chosen.
//
// Each head is its person's own, as a 3D scan would show it (one egg for every
// head with the photo's luminance engraved on it reads as sixteen identical
// death masks). A head is, per person:
//   its silhouette — the portrait's own head (hair, ears, face, the neck down
//     to the collar; no shoulders, no background), a matte in heads/<id>.png
//     beside the portraits. Each was traced by eye on a 10 px grid and the edge
//     then snapped to the photo's colours (a k-means colour model of face and
//     background, sampled from the face box and the photo's border, decides a
//     4 px band either side of the tracing; opened, closed, holes filled,
//     blurred), checked one by one on a contact sheet;
//   its volume — the silhouette blown up as a membrane (∇²u = −1 inside, height
//     2√u), sunk under the jaw to a lower membrane of the neck alone, so the
//     jaw stands over the neck; on it a sculpted face (formAt: brow, sockets, nose, lips, chin,
//     cheekbones) at the face box's proportions;
//   its detail — the photograph's luminance band-passed fine (pores of the
//     hair, the rims of glasses, the lips' line), a thin layer only.
// A head is 3D first and textured second, as a scan is.
//
// The portraits are public/images/0908/tech-power-faces (Commons, see
// attribution.json there). Their face boxes were measured by eye (eyes, mouth
// and chin on a pixel grid; the face's height taken as the eyes-to-chin
// distance over 0.58, its centre 0.08 of it below the eyes). 013 Mira Murati
// (a profile behind a hand) and 016 Safra Catz (a small full-length figure)
// were replaced by 017 Mustafa Suleyman and 078 Bill Gates; 002 Zuckerberg is
// the only portrait of him in the set and stays turned.

// Three files: the table of faces (face-table.ts), the sculpt (head-sculpt.ts, pure) and the portraits' loading
// (portrait.ts).

export { FACES, type FaceBox, type FaceEntry } from "./face-table.ts";
export { HEAD_REACH, headFrame, headSurface, type Portrait } from "./head-sculpt.ts";
export { loadPortrait } from "./portrait.ts";
