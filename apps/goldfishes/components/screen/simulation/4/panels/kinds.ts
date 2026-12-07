// The kinds as the panels list them: the first groups in one row, the catalogue's groups folded.

import { CATALOGUE_GROUP_IDS, GROUPS, KINDS_OF, OBJECT_LABELS, type ObjectGroup, type ObjectKind } from "../objects/kinds/parameters";

/** The groups whose kinds a panel shows as one row. */
export const BASE_PANEL_GROUPS: readonly ObjectGroup[] = GROUPS.filter((group) => !CATALOGUE_GROUP_IDS.has(group));
/** The catalogue's groups, each folded. */
export const CATALOGUE_PANEL_GROUPS: readonly ObjectGroup[] = GROUPS.filter((group) => CATALOGUE_GROUP_IDS.has(group));

/** A field kind's name: the bubble's, an object's, or the kind itself. */
export const kindLabel = (kind: string) => (kind === "bubble" ? "버블" : (OBJECT_LABELS[kind as ObjectKind] ?? kind));

/** The first row of chips to pick a kind from: the bubble and the first groups' kinds. */
export const FIRST_KINDS: readonly string[] = ["bubble", ...BASE_PANEL_GROUPS.flatMap((group) => KINDS_OF[group])];
