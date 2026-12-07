// 소리's tables and current-choice labels, by the version: 1 the soundscapes, 2 platforms' notifications
// synthesised, 3 their own files.

import { RAW_GROUPS, REAL_SCAPES } from "../sound/options";
import { SOUNDSCAPES, type SoundParameters } from "../sound/sound";
import { SOUND_CONTROLS, SOUND_RAW_CONTROLS } from "../state/controls";
import { optionsById } from "../ui/pick";

export const VERSION_OPTIONS = ([1, 2, 3] as const).map((version) => ({ value: version, label: `v${version}` }));
export const PILE_OPTIONS = optionsById([
  { id: "clean", label: "그대로" },
  { id: "brutal", label: "브루털" },
] as const);
export const SCAPE_OPTIONS = optionsById(SOUNDSCAPES);
export const REAL_OPTIONS = optionsById(REAL_SCAPES);
/** The synthesised notifications by group; a group has no id, so its label names it. */
export const RAW_OPTION_GROUPS = RAW_GROUPS.map((group) => ({ label: group.label, options: optionsById(group.kinds) }));

/** Versions 2 and 3 play notifications as they are; they share sliders and the 겹침 row. */
export const isRaw = (sound: SoundParameters) => sound.version >= 2;

export const soundControlsOf = (sound: SoundParameters) => (isRaw(sound) ? SOUND_RAW_CONTROLS : SOUND_CONTROLS);

/** The panel's first line. */
export function soundNote(sound: SoundParameters) {
  if (sound.version === 3) return "금붕어가 버블에 닿는 순간마다 · 플랫폼의 실제 알림음 파일 그대로";
  if (isRaw(sound)) return "금붕어가 버블에 닿는 순간마다 · 플랫폼 알림 하나, 그대로 · 순위가 높을수록 크게, 여러 개 쌓여";
  return "금붕어가 버블에 닿는 순간마다 · 페이지마다 제 음, 순위가 높을수록 낮고 무겁게";
}

/** The 소리결 now chosen, shown after the fold's title. */
export function scapeLabel(sound: SoundParameters) {
  if (sound.version === 3) return REAL_SCAPES.find((option) => option.id === sound.real)?.label;
  if (!isRaw(sound)) return SOUNDSCAPES.find((option) => option.id === sound.scape)?.label;
  if (sound.raw === "mixed") return "섞임";
  return RAW_GROUPS.flatMap((group) => group.kinds).find((option) => option.id === sound.raw)?.label;
}

export const shapeTitle = (sound: SoundParameters) => (isRaw(sound) ? "겹침 · 부서짐" : "공간 · 부서짐");
