# pictures

The pictures laid on the raft (screen/simulation/4, 2D 이미지).

    <version>/<set>/<NN>.webp      NN from 01, two digits

Every picture here is webp (artist, 2026-12-07: without being told again, anything added to this folder is
converted to webp, e.g. `cwebp -q 82 -m 6 in.jpg -o NN.webp`).

`<version>/all/<version>-all.webp` is the whole version on one sheet, a row of tiles per set, to look at, and
`<version>/all/<version>-topics.tsv` is the list of what each generated picture is (set, file, topic); the app reads
neither. Make it again when pictures are added.

- `v1`: photographs from Wikimedia Commons (cats, kisses, politicians).
- `v2`: photographs made with Codex's image tool: plain things of four domains (news, market, tech, gossip).
- `v3`: generated cut-ups, a known scene with its subject swapped.
- `v4`: generated charged moments of the same four domains.

The list the code reads is `components/screen/simulation/4/render/materials/media/pictures.ts`: a set's folder name,
its label and how many files it has. Adding a set is its files here and one line there.

`v4` is also what the mobiles of pc/2d-mobiles/5 show: `components/pc/2d-mobiles/5/content/events.ts` has one row for
each v4 picture, in file order (its keyword and what is said about it). A picture added to v4 needs a row there too.
