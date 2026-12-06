import { config } from "./config";
import { maxAir, reachBonus } from "./shop";
import type { DiveState, Fish, Jelly } from "./types";

function mulberry32(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createDive(seed: number, tank = 0, line = 0): DiveState {
  const rand = mulberry32(seed);
  const diver = {
    x: config.dive.width / 2,
    y: config.dive.surfaceY,
    vx: 0,
    vy: 0,
    oxygen: maxAir(tank),
    score: 0,
    deepest: config.dive.surfaceY,
    invuln: 0,
    facing: 1,
  };
  return {
    phase: "ready",
    committed: false,
    diver,
    fish: spawnFish(rand),
    jellies: spawnJellies(rand),
    elapsed: 0,
    maxOxygen: maxAir(tank),
    reach: reachBonus(line),
  };
}

function spawnFish(rand: () => number): Fish[] {
  const list: Fish[] = [];
  const margin = config.dive.spawnMargin;
  const span = config.dive.width - margin * 2;
  let id = 1;
  for (const kind of config.fish.kinds) {
    let n = 0;
    while (n < kind.count) {
      const dir = rand() < 0.5 ? -1 : 1;
      const fish: Fish = {
        id,
        kind: kind.id,
        points: kind.points,
        x: margin + rand() * span,
        y: kind.minY + rand() * (kind.maxY - kind.minY),
        w: kind.w,
        h: kind.h,
        color: kind.color,
        vx: dir * (36 + rand() * 48),
        alive: true,
      };
      list.push(fish);
      id += 1;
      n += 1;
    }
  }
  return list;
}

function spawnJellies(rand: () => number): Jelly[] {
  const list: Jelly[] = [];
  const jelly = config.hazards.jelly;
  const margin = config.dive.spawnMargin;
  const span = config.dive.width - margin * 2;
  let i = 0;
  while (i < jelly.count) {
    const item: Jelly = {
      id: i + 1,
      x: margin + rand() * span,
      y: jelly.minY + rand() * (jelly.maxY - jelly.minY),
      r: jelly.radius,
      color: jelly.color,
      phase: rand() * Math.PI * 2,
    };
    list.push(item);
    i += 1;
  }
  return list;
}
