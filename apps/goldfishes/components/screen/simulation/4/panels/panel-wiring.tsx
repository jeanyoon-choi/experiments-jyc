// What each panel takes: one entry a panel, what it reads of the settings and which setters it is given. To change
// what a panel takes, change its entry; to add a panel, add its id (state/schema.ts PanelId), its entry here and
// its trigger (panel-icons.tsx). The panels themselves take plain props and know nothing of the settings' shape.

import type { ReactNode } from "react";
import type { useTouchSound } from "../sound/use-touch-sound";
import type { PanelId } from "../state/schema";
import type { useSettings } from "../state/use-settings";
import { FishPanel } from "./fish-panel";
import { NetworkPanel } from "./network-panel";
import { ObjectPanel } from "./object-panel";
import { SoundPanel } from "./sound-panel";
import { SystemPanel } from "./system-panel";
import { VisualPanel } from "./visual-panel";

type Settings = ReturnType<typeof useSettings>;
type TouchSound = ReturnType<typeof useTouchSound>;
export type Wiring = { settings: Settings; touchSound: TouchSound };

export const PANELS: Record<PanelId, (wiring: Wiring) => ReactNode> = {
  system: ({ settings: { state, actions } }) => <SystemPanel system={state.system} onSystem={actions.system} />,
  network: ({ settings: { state, actions } }) => (
    <NetworkPanel
      view={state.view}
      onView={actions.view}
      rates={state.rates}
      onRates={actions.rates}
      damping={state.damping}
      onDamping={actions.damping}
      population={state.population}
      onPopulation={actions.population}
      groups={state.groups}
      onGroups={actions.groups}
      diversity={state.diversity}
      onDiversity={actions.diversity}
      onReshuffle={actions.reshuffle}
      flow={(state.visual.flow ?? 1) >= 0.5}
      onFlow={actions.flow}
      portions={state.visual.portions}
      onPortions={actions.portions}
    />
  ),
  visual: ({ settings: { state, set, actions } }) => <VisualPanel visual={state.visual} setVisual={set.visual} onExport={actions.export} />,
  objects: ({ settings: { state, set } }) => <ObjectPanel objects={state.objects} setObjects={set.objects} />,
  fish: ({ settings: { state, set, actions } }) => (
    <FishPanel
      count={state.fishCount}
      onCount={set.fishCount}
      fish={state.fish}
      setFish={set.fish}
      palette={state.fishPalette}
      onPalette={set.fishPalette}
      feedback={state.feedback}
      setFeedback={set.feedback}
      life={state.life}
      setLife={set.life}
      onDefaults={actions.fishDefaults}
      onOpening={actions.opening}
    />
  ),
  sound: ({ settings: { state, set }, touchSound }) => <SoundPanel on={touchSound.on} onToggle={touchSound.toggle} sound={state.sound} setSound={set.sound} />,
};
