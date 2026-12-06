import Phaser from "phaser";
import { drawDiver, hex, makeFish, makeJelly, paintSea } from "./art";
import { readIntent } from "../input/pad";
import { config } from "../sim/config";
import { createDive } from "../sim/field";
import { stepDive } from "../sim/rules";
import type { DiveState, Fish, Jelly } from "../sim/types";
import { blip } from "../audio/tones";
import { loadSave } from "../sim/save";
import { finishDive, markDiveStart, paintHud, showReady } from "../ui/hud";

interface Bubble {
  node: Phaser.GameObjects.Arc;
  x: number;
  y: number;
  speed: number;
}

interface Run {
  state: DiveState;
  diverGfx: Phaser.GameObjects.Graphics;
  fishGfx: Phaser.GameObjects.Graphics[];
  jellyGfx: Phaser.GameObjects.Graphics[];
  bubbles: Bubble[];
  anchor: Phaser.GameObjects.Zone;
  ended: boolean;
  paused: boolean;
}

let run: Run | null = null;

export class PlayScene extends Phaser.Scene {
  constructor() {
    super("play");
  }

  setPaused(on: boolean): void {
    if (run) {
      run.paused = on;
    }
  }

  phase(): string {
    return run ? run.state.phase : "";
  }

  init(data: { auto?: boolean } | undefined): void {
    const auto = data?.auto === true;
    this.data.set("auto", auto);
  }

  create(): void {
    const auto = this.data.get("auto") === true;
    const save = loadSave();
    const state = createDive(Date.now() >>> 0, save.tank, save.line);
    if (auto) {
      state.phase = "dive";
    }
    paintSea(this);
    const diverGfx = this.add.graphics();
    diverGfx.setDepth(5);
    const anchor = this.add.zone(state.diver.x, state.diver.y, 8, 8);
    this.cameras.main.setBounds(0, 0, config.dive.width, config.dive.worldDepth);
    this.cameras.main.startFollow(anchor, true, 0.16, 0.2, 0, 110);
    run = {
      state,
      diverGfx,
      fishGfx: state.fish.map((fish) => makeFish(this, fish)),
      jellyGfx: state.jellies.map((jelly) => makeJelly(this, jelly)),
      bubbles: makeBubbles(this),
      anchor,
      ended: false,
      paused: false,
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      run = null;
    });
    if (!auto) {
      showReady(save);
    }
    paintHud(state);
  }

  begin(): void {
    if (!run) {
      return;
    }
    if (run.state.phase === "ready") {
      run.state.phase = "dive";
      run.state.diver.y = config.dive.surfaceY;
      run.state.committed = false;
      markDiveStart();
      return;
    }
    this.scene.restart({ auto: true });
    markDiveStart();
  }

  update(time: number, delta: number): void {
    if (!run) {
      return;
    }
    if (run.paused) {
      return;
    }
    const dt = Math.min(0.05, delta / 1000);
    const before = run.state.phase;
    const score = run.state.diver.score;
    const air = run.state.diver.oxygen;
    stepDive(run.state, readIntent(), dt);
    if (run.state.diver.score > score) {
      blip(660, 0.08, 0.05);
    }
    if (run.state.diver.oxygen < air - 5) {
      blip(150, 0.2, 0.07);
    }
    run.anchor.setPosition(run.state.diver.x, run.state.diver.y);
    drawDiver(run.diverGfx, run.state.diver, time / 1000);
    syncFish(run.state.fish, run.fishGfx);
    syncJelly(run.state.jellies, run.jellyGfx);
    driftBubbles(run.bubbles, dt);
    paintHud(run.state);
    if (before === "dive" && run.state.phase !== "dive" && !run.ended) {
      run.ended = true;
      finishDive(run.state);
    }
  }
}

function syncFish(fish: Fish[], views: Phaser.GameObjects.Graphics[]): void {
  let i = 0;
  while (i < fish.length) {
    const item = fish[i];
    const view = views[i];
    if (item && view) {
      view.setPosition(item.x, item.y);
      const face = item.vx >= 0 ? 1 : -1;
      view.setScale(face, 1);
      view.setVisible(item.alive);
    }
    i += 1;
  }
}

function syncJelly(jellies: Jelly[], views: Phaser.GameObjects.Graphics[]): void {
  let i = 0;
  while (i < jellies.length) {
    const item = jellies[i];
    const view = views[i];
    if (item && view) {
      view.setPosition(item.x, item.y);
      const pulse = 1 + Math.sin(item.phase) * 0.08;
      view.setScale(pulse, pulse);
    }
    i += 1;
  }
}

function makeBubbles(scene: Phaser.Scene): Bubble[] {
  const list: Bubble[] = [];
  let i = 0;
  while (i < 16) {
    const x = 24 + ((i * 83) % 430);
    const y = 180 + ((i * 419) % 2400);
    const radius = 2 + (i % 3);
    const node = scene.add.circle(x, y, radius, hex(config.palette.bubble), 0.4);
    node.setDepth(2);
    const speed = 16 + (i % 5) * 6;
    list.push({ node, x, y, speed });
    i += 1;
  }
  return list;
}

function driftBubbles(bubbles: Bubble[], dt: number): void {
  const top = config.dive.surfaceY + 8;
  const bottom = config.dive.worldDepth - 30;
  for (const bubble of bubbles) {
    bubble.y -= bubble.speed * dt;
    if (bubble.y < top) {
      bubble.y = bottom;
    }
    bubble.node.setPosition(bubble.x, bubble.y);
  }
}
