import { bobJellies, catchFish, sting, swimFish } from "./actors";
import { config } from "./config";
import type { DiveState } from "./types";

export interface Intent {
  left: boolean;
  right: boolean;
  rise: boolean;
}

export function stepDive(state: DiveState, intent: Intent, dt: number): void {
  const capped = Math.min(0.05, dt);
  state.elapsed += capped;
  if (state.phase === "ready") {
    const wave = Math.sin(state.elapsed * 2) * config.dive.bob;
    state.diver.y = config.dive.surfaceY + wave;
    state.diver.x = config.dive.width / 2;
    state.diver.facing = 1;
    return;
  }
  if (state.phase !== "dive") {
    return;
  }
  moveDiver(state, intent, capped);
  swimFish(state, capped);
  bobJellies(state, capped);
  catchFish(state);
  sting(state);
  clampDiver(state.diver);
  finish(state);
}

function moveDiver(state: DiveState, intent: Intent, dt: number): void {
  const diver = state.diver;
  const dive = config.dive;
  let dir = 0;
  if (intent.left) {
    dir -= 1;
  }
  if (intent.right) {
    dir += 1;
  }
  diver.vx = dir * dive.swim;
  if (dir !== 0) {
    diver.facing = dir;
  }
  diver.vy = intent.rise ? -dive.rise : dive.sink;
  diver.x += diver.vx * dt;
  diver.y += diver.vy * dt;
  clampDiver(diver);
  if (diver.y > diver.deepest) {
    diver.deepest = diver.y;
  }
  const depth = diver.y - dive.surfaceY;
  if (depth > dive.commit) {
    state.committed = true;
  }
  breathe(state, intent, dt, depth);
  if (diver.invuln > 0) {
    diver.invuln -= dt;
  }
}

function breathe(state: DiveState, intent: Intent, dt: number, depth: number): void {
  const diver = state.diver;
  const dive = config.dive;
  if (depth <= 0 && !state.committed) {
    diver.oxygen = Math.min(state.maxOxygen, diver.oxygen + dive.refill * dt);
    return;
  }
  if (depth <= 0) {
    return;
  }
  let drain = dive.oxygenDrain + depth * dive.depthDrain;
  if (intent.rise) {
    drain += dive.riseDrain;
  }
  diver.oxygen -= drain * dt;
}

function clampDiver(diver: DiveState["diver"]): void {
  const dive = config.dive;
  const margin = dive.spawnMargin;
  const maxX = dive.width - margin;
  const floor = dive.worldDepth - margin;
  if (diver.x < margin) {
    diver.x = margin;
  }
  if (diver.x > maxX) {
    diver.x = maxX;
  }
  if (diver.y < dive.surfaceY) {
    diver.y = dive.surfaceY;
  }
  if (diver.y > floor) {
    diver.y = floor;
  }
}

function finish(state: DiveState): void {
  const diver = state.diver;
  if (diver.oxygen <= 0) {
    diver.oxygen = 0;
    state.phase = "drowned";
    return;
  }
  const depth = diver.y - config.dive.surfaceY;
  if (state.committed && depth <= 0) {
    state.phase = "surfaced";
  }
}
