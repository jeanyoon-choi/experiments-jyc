#!/bin/zsh
# Makes pictures with the Codex CLI's image tool (docs/harness/image-generation-codex.md).
#
#   scripts/codex-images.sh <work folder> <prompts.tsv> [model] [per run]
#
# prompts.tsv: one picture a line, "name<TAB>prompt" (name without extension). The pictures come out as
# <work folder>/out/<name>.png; each run's log and last message as <work folder>/log/run-N.{log,last}.
# The work folder must be outside the repository (the session scratchpad): Codex may write only there.
set -e
setopt null_glob
work=${1:?work folder}; prompts=${2:?prompts.tsv}; model=${3:-gpt-6-astra}; per=${4:-4}
mkdir -p "$work/out" "$work/log" "$work/jobs"
rm -f "$work"/jobs/* "$work"/log/*
split -l "$per" "$prompts" "$work/jobs/run-"
pids=()
for job in "$work"/jobs/run-*; do
  name=${job:t}
  {
    echo "Use your image generation tool to make the pictures below, each one its own generation (never a grid), at the largest size and highest quality the tool offers. Save each as a PNG in ./out under the given name. Do nothing else: change no other file. If the tool refuses a picture, say which and why, and go on with the rest."
    echo
    while IFS=$'\t' read -r file prompt; do echo "out/$file.png : $prompt"; echo; done < "$job"
    echo "When done, list the files you saved with their pixel sizes."
  } > "$job.txt"
  codex exec -m "$model" --skip-git-repo-check -s workspace-write -C "$work" -o "$work/log/$name.last" - < "$job.txt" > "$work/log/$name.log" 2>&1 &
  pids+=($!)
done
for pid in $pids; do wait $pid || true; done
ls -1 "$work/out"
