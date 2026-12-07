// Every catalogue group (types.ts), in the panels' order. Each group's module is its own; add one here to show it.

import ai from "./ai.ts";
import apps from "./apps.ts";
import ui from "./ui.ts";
import type { CatalogueGroup } from "./types.ts";

export const CATALOGUE: readonly CatalogueGroup[] = [ui, apps, ai];
