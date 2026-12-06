import { config } from "./config";
import type { SaveData } from "./types";

export type Upgrade = "tank" | "line";

export function costOf(save: SaveData, kind: Upgrade): number | null {
  const costs = config.shop[kind].costs;
  const level = save[kind];
  return level >= costs.length ? null : (costs[level] ?? null);
}

export function buy(save: SaveData, kind: Upgrade): boolean {
  const cost = costOf(save, kind);
  if (cost === null || save.coins < cost) {
    return false;
  }
  save.coins -= cost;
  save[kind] += 1;
  return true;
}

export function maxAir(tank: number): number {
  return config.dive.oxygen + tank * config.shop.tank.step;
}

export function reachBonus(line: number): number {
  return line * config.shop.line.step;
}

export function starsFor(score: number): number {
  return config.shop.stars.filter((need) => score >= need).length;
}
