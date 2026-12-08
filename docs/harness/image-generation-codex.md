# Making pictures with Codex

Any agent on this machine can have the Codex CLI make pictures: it has an image tool, and the artist's ChatGPT account
pays for it (no API key, no other service). Used first for Goldfishes simulation/4's picture sets (2026-12-07).

## Run it

```sh
scripts/codex-images.sh <work folder> <prompts.tsv> [model] [per run]
```

- `<work folder>`: a folder outside the repository, in the session's scratchpad. Codex is sandboxed to it
  (`-s workspace-write`) and writes nothing else.
- `prompts.tsv`: one picture a line, `name<TAB>prompt`.
- Out: `<work folder>/out/<name>.png` (1254 × 1254 for a square, 2026-12-07), and each run's log in `log/`.
- `per run` (default 4): pictures per Codex run; the runs go in parallel. Sixteen pictures took about ten minutes.
- Keep to five runs at a time: with ten at once three failed with "429 Too Many Requests" (2026-12-07). The script starts
  every run together, so give it at most forty pictures a call at eight a run, and call it again for the rest.
- The tool refuses some pictures (sexual, violence, a real person by name); the run's `.last` file names them.

## Which model

`-m` names the Codex model that calls the image tool, not the image model itself. With the ChatGPT account, as tried
on 2026-12-07: `gpt-6.2-astra` (the default in `~/.codex/config.toml`), `gpt-6.2-sol`, `gpt-6.1-terra` and
`gpt-6.1-sol` are refused ("not supported when using Codex with a ChatGPT account"); `gpt-6-astra`, `gpt-6-sol`,
`gpt-5.6-sol` and `gpt-reserve` answer. The script's default is `gpt-6-astra`. Do not edit `~/.codex/config.toml`;
pass `-m`.

## After

- Look at every picture before using it (a contact sheet: `ffmpeg -pattern_type glob -i 'out/*.png' -vf
  "scale=300:300,tile=4x4" -frames:v 1 sheet.png`). Say what came out off the brief.
- Convert for the app with `cwebp -q <quality> -resize <w> <h> in.png -o out.webp`; keep the PNGs out of the repository.
- Record in the experiment's doc what was asked, the prompts' conditions, and the artist's verdict.

## Writing the prompts

What the artist rejected and why is in the experiment's doc (Goldfishes:
`apps/goldfishes/components/screen/simulation/docs/4.md`, "Generated picture sets"). In short: ask for a real
photograph by its making (who shot it, with what, in what light), never for "saturated, high contrast, glossy".
