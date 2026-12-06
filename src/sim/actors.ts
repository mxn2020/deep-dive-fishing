import { config } from "./config";
import type { DiveState } from "./types";

export function swimFish(state: DiveState, dt: number): void {
  const margin = config.dive.spawnMargin;
  const maxX = config.dive.width - margin;
  for (const fish of state.fish) {
    if (!fish.alive) {
      continue;
    }
    fish.x += fish.vx * dt;
    if (fish.x < margin) {
      fish.x = margin;
      fish.vx = Math.abs(fish.vx);
    }
    if (fish.x > maxX) {
      fish.x = maxX;
      fish.vx = -Math.abs(fish.vx);
    }
  }
}

export function bobJellies(state: DiveState, dt: number): void {
  const jelly = config.hazards.jelly;
  const margin = config.dive.spawnMargin;
  const maxX = config.dive.width - margin;
  for (const item of state.jellies) {
    item.phase += dt * 1.4;
    item.x += Math.sin(item.phase) * jelly.drift * dt;
    item.y += Math.cos(item.phase * 0.7) * jelly.bob * dt;
    if (item.x < margin) {
      item.x = margin;
    }
    if (item.x > maxX) {
      item.x = maxX;
    }
    if (item.y < jelly.minY) {
      item.y = jelly.minY;
    }
    if (item.y > jelly.maxY) {
      item.y = jelly.maxY;
    }
  }
}

function near(ax: number, ay: number, bx: number, by: number, limit: number): boolean {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy <= limit * limit;
}

export function catchFish(state: DiveState): void {
  const diver = state.diver;
  for (const fish of state.fish) {
    if (!fish.alive) {
      continue;
    }
    const limit = config.dive.diverRadius + state.reach + Math.min(fish.w, fish.h) * 0.45;
    if (near(diver.x, diver.y, fish.x, fish.y, limit)) {
      fish.alive = false;
      diver.score += fish.points;
    }
  }
}

export function sting(state: DiveState): void {
  const diver = state.diver;
  if (diver.invuln > 0) {
    return;
  }
  const jelly = config.hazards.jelly;
  for (const item of state.jellies) {
    const limit = config.dive.diverRadius + item.r * 0.75;
    if (!near(diver.x, diver.y, item.x, item.y, limit)) {
      continue;
    }
    diver.oxygen -= jelly.oxygen;
    diver.invuln = config.dive.invuln;
    const dx = diver.x - item.x;
    diver.x += dx >= 0 ? 26 : -26;
    diver.y -= 12;
    return;
  }
}
