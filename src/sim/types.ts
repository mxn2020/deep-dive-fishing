export const SAVE_VERSION = 1;

export interface SaveData {
  version: number;
  best: number;
  dives: number;
  lastScore: number;
  lastSurfaced: boolean;
  coins: number;
  tank: number;
  line: number;
}

export interface FishKind {
  id: string;
  points: number;
  minY: number;
  maxY: number;
  color: string;
  w: number;
  h: number;
  count: number;
}

export interface Fish {
  id: number;
  kind: string;
  points: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  vx: number;
  alive: boolean;
}

export interface Jelly {
  id: number;
  x: number;
  y: number;
  r: number;
  color: string;
  phase: number;
}

export interface Diver {
  x: number;
  y: number;
  vx: number;
  vy: number;
  oxygen: number;
  score: number;
  deepest: number;
  invuln: number;
  facing: number;
}

export type Phase = "ready" | "dive" | "surfaced" | "drowned";

export interface DiveState {
  phase: Phase;
  committed: boolean;
  diver: Diver;
  fish: Fish[];
  jellies: Jelly[];
  elapsed: number;
  maxOxygen: number;
  reach: number;
}
