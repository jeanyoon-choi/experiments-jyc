import type { LifeParameters } from "../fish/lifecycle";
import { LIFE_CONTROLS } from "../state/controls";

export const TINT_LABELS = ["물듦 끔", "물듦 켬"] as const;

/** What the fold shows after its title. */
export const lifeLabel = (life: LifeParameters) => (life.enabled >= 0.5 ? "켬" : "끔");

/** 생애주기's sliders: how fast a fish takes colour only while 물듦 is on. */
export const lifeControlsOf = (life: LifeParameters) => LIFE_CONTROLS.filter((control) => control.key !== "tintRate" || life.tint >= 0.5);
