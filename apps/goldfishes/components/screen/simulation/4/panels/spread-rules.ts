// 전파's tables: the strains by name and colour, the routes, and what is armed.

import { SPREAD_ROUTE_LABELS, SPREAD_ROUTES, STRAINS, type SpreadParameters } from "../spread/contagion";
import { cssRgb } from "../ui/css-colour";

const STRAIN_IDS = ["pink", "teal", "yellow", "blue", "orange"] as const;
const STRAIN_NAMES = ["분홍", "청록", "형광 노랑", "파랑", "주황"] as const;

/** The strains in their order (`spread.strain` is the place in it), each with its name and its colour for CSS. */
export const STRAIN_OPTIONS = STRAINS.map((colour, index) => ({ id: STRAIN_IDS[index] ?? `strain-${index}`, index, name: STRAIN_NAMES[index], css: cssRgb(colour) }));

/** The strain now chosen: its name, and its colour (the first strain's if the value is out of the table). */
export function armedStrain(spread: SpreadParameters) {
  const index = Math.round(spread.strain);
  return { name: STRAIN_NAMES[index], css: cssRgb(STRAINS[index] ?? STRAINS[0]!) };
}

/** The routes by their place in the table, which is what `spread.route` holds. */
export const ROUTE_OPTIONS = SPREAD_ROUTES.map((route, index) => ({ value: index, label: SPREAD_ROUTE_LABELS[route] }));
