import Phaser from "phaser";
import { config } from "../sim/config";
import type { Diver, Fish, Jelly } from "../sim/types";

export function hex(color: string): number {
  const cleaned = color.startsWith("#") ? color.slice(1) : color;
  return Number.parseInt(cleaned, 16);
}

export function paintSea(scene: Phaser.Scene): void {
  const g = scene.add.graphics();
  const dive = config.dive;
  const palette = config.palette;
  g.setDepth(0);
  g.fillStyle(hex(palette.sky), 1);
  g.fillRect(0, 0, dive.width, dive.surfaceY);
  const bands = [
    { y: dive.surfaceY, h: 560, color: palette.shallow },
    { y: dive.surfaceY + 560, h: 620, color: palette.mid },
    { y: dive.surfaceY + 1180, h: 700, color: palette.deep },
    { y: dive.surfaceY + 1880, h: dive.worldDepth, color: palette.abyss },
  ];
  for (const band of bands) {
    g.fillStyle(hex(band.color), 1);
    g.fillRect(0, band.y, dive.width, band.h);
  }
  g.fillStyle(hex(palette.sand), 1);
  g.fillRect(0, dive.worldDepth - 70, dive.width, 70);
  g.fillStyle(hex(palette.rock), 1);
  g.fillEllipse(70, dive.worldDepth - 48, 90, 28);
  g.fillEllipse(240, dive.worldDepth - 40, 120, 26);
  g.fillEllipse(400, dive.worldDepth - 50, 80, 24);
  g.fillStyle(hex(palette.kelp), 1);
  let i = 0;
  while (i < Math.ceil(dive.width / 58)) {
    const x = 28 + i * 58;
    g.fillEllipse(x, dive.worldDepth - 110, 12, 90);
    g.fillEllipse(x + 8, dive.worldDepth - 150, 10, 60);
    i += 1;
  }
  g.fillStyle(0xffffff, 0.45);
  g.fillRect(0, dive.surfaceY - 4, dive.width, 8);
  const label = scene.add.text(16, dive.surfaceY - 36, "SURFACE", {
    fontFamily: "Inter, Helvetica Neue, Arial, sans-serif",
    fontSize: "16px",
    color: "#121a2b",
  });
  label.setDepth(1);
}

export function makeFish(scene: Phaser.Scene, fish: Fish): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(hex(fish.color), 1);
  g.fillEllipse(0, 0, fish.w, fish.h);
  g.fillTriangle(-fish.w * 0.35, 0, -fish.w * 0.72, -fish.h * 0.55, -fish.w * 0.72, fish.h * 0.55);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(fish.w * 0.18, -2, 2.4);
  g.fillStyle(0x121a2b, 1);
  g.fillCircle(fish.w * 0.22, -2, 1.1);
  g.setPosition(fish.x, fish.y);
  g.setDepth(3);
  return g;
}

export function makeJelly(scene: Phaser.Scene, jelly: Jelly): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const color = hex(jelly.color);
  g.fillStyle(color, 0.9);
  g.fillEllipse(0, 0, jelly.r * 2, jelly.r * 1.45);
  g.fillStyle(0xffffff, 0.85);
  g.fillCircle(-6, -2, 2);
  g.fillCircle(6, -2, 2);
  g.lineStyle(2, color, 0.8);
  g.beginPath();
  g.moveTo(-10, 6);
  g.lineTo(-14, 28);
  g.moveTo(0, 8);
  g.lineTo(0, 34);
  g.moveTo(10, 6);
  g.lineTo(14, 28);
  g.strokePath();
  g.setPosition(jelly.x, jelly.y);
  g.setDepth(4);
  return g;
}

export function drawDiver(g: Phaser.GameObjects.Graphics, diver: Diver, time: number): void {
  g.clear();
  g.setPosition(diver.x, diver.y);
  const face = diver.facing >= 0 ? 1 : -1;
  g.setScale(face, 1);
  const kick = Math.sin(time * 9) * 7;
  const palette = config.palette;
  g.fillStyle(hex(palette.tank), 1);
  g.fillRoundedRect(-16, -10, 12, 18, 3);
  g.fillStyle(hex(palette.diver), 1);
  g.fillEllipse(4, 0, 26, 16);
  g.fillStyle(hex(palette.mask), 1);
  g.fillCircle(12, -1, 4.5);
  g.fillStyle(hex(palette.flipper), 1);
  g.fillTriangle(-2, 5, -18, 10 + kick, -4, 14);
  g.fillStyle(hex(palette.bubble), 0.9);
  g.fillCircle(-18, -16, 2);
  const blink = diver.invuln > 0 && Math.sin(time * 30) > 0;
  g.setAlpha(blink ? 0.35 : 1);
}
