"use client";

// Picks the animated "how it works" scene for a topic.
//
// Every scene is hand-drawn for its component and takes the index of the
// step currently being explained, so the drawing lights up the stage the
// professor is talking about. Topics without a scene fall back to nothing —
// the slide still has its heading, explanation and flow list.

import { CaseScene, CpuScene, GpuScene, MotherboardScene, RamScene } from "./core";
import { HddScene, M2Scene, SsdScene } from "./storage";
import { AvrScene, CoolerScene, FansScene, PsuScene, UpsScene } from "./power";
import { KeyboardScene, MonitorScene, MouseScene } from "./peripherals";

type SceneComponent = (props: { step: number }) => React.ReactElement;

// Keyed by the component ids used in components.ts.
const SCENES: Record<string, SceneComponent> = {
  "pc-case": CaseScene,
  cpu: CpuScene,
  motherboard: MotherboardScene,
  ram: RamScene,
  gpu: GpuScene,
  ssd: SsdScene,
  "m2-ssd": M2Scene,
  hdd: HddScene,
  "power-supply": PsuScene,
  "cpu-cooler": CoolerScene,
  "case-fans": FansScene,
  keyboard: KeyboardScene,
  mouse: MouseScene,
  monitor: MonitorScene,
  ups: UpsScene,
  avr: AvrScene,
};

/** True when this topic has an animated scene to show. */
export function hasTeachVisual(id: string) {
  return id in SCENES;
}

/** The animated mechanism for one topic at one step. */
export function TeachVisual({ id, step }: { id: string; step: number }) {
  const Component = SCENES[id];
  if (!Component) return null;
  return <Component step={step} />;
}
