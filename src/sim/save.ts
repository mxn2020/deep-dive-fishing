import { config } from "./config";
import type { DiveState, SaveData } from "./types";
import { SAVE_VERSION } from "./types";

const KEY = "deep-dive-fishing";

let best = 0;

export function currentBest(): number {
  return best;
}

export function loadSave(): SaveData {
  const save = read();
  best = save.best;
  return save;
}

function blank(): SaveData {
  return {
    version: SAVE_VERSION,
    best: 0,
    dives: 0,
    lastScore: 0,
    lastSurfaced: false,
    coins: 0,
    tank: 0,
    line: 0,
  };
}

function read(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return blank();
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    return migrate(data) ?? blank();
  } catch {
    return blank();
  }
}

export function migrate(data: Partial<SaveData>): SaveData | null {
  if (data.version !== SAVE_VERSION) {
    return null;
  }
  if (typeof data.best !== "number") {
    return null;
  }
  const dives = typeof data.dives === "number" ? data.dives : 0;
  const lastScore = typeof data.lastScore === "number" ? data.lastScore : 0;
  const lastSurfaced = data.lastSurfaced === true;
  const num = (v: unknown): number => (typeof v === "number" && v >= 0 ? Math.floor(v) : 0);
  return {
    version: SAVE_VERSION,
    best: data.best,
    dives,
    lastScore,
    lastSurfaced,
    coins: num(data.coins),
    tank: num(data.tank),
    line: num(data.line),
  };
}

export function saveSave(data: SaveData): void {
  best = data.best;
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function recordDive(save: SaveData, state: DiveState): SaveData {
  const surfaced = state.phase === "surfaced";
  const score = state.diver.score;
  const earned = surfaced ? score : Math.floor((score * config.shop.drownedPercent) / 100);
  const nextBest = surfaced ? Math.max(save.best, score) : save.best;
  const next: SaveData = {
    version: SAVE_VERSION,
    best: nextBest,
    dives: save.dives + 1,
    lastScore: score,
    lastSurfaced: surfaced,
    coins: save.coins + earned,
    tank: save.tank,
    line: save.line,
  };
  saveSave(next);
  return next;
}
