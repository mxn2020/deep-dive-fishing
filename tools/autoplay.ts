// Headless auto-play: npm run sim. Bots dive, chase fish and surface; they report how many dives bank a catch and how upgrades change it. Not part of the build.
import { config } from "../src/sim/config";
import { createDive } from "../src/sim/field";
import { stepDive } from "../src/sim/rules";
import { starsFor } from "../src/sim/shop";

let seed = 3;
const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** depthM: how deep it plans to go; reserve: spare air it keeps for the swim up (1 = exact, higher = safer). */
function dive(depthM: number, reserve: number, tank: number, line: number): { surfaced: boolean; score: number } {
  const st = createDive(Math.floor(rnd() * 1e9), tank, line);
  st.phase = "dive";
  const dt = 1 / 30;
  const d = config.dive;
  for (let t = 0; t < 400 && st.phase === "dive"; t += dt) {
    const dv = st.diver, depth = dv.y - d.surfaceY;
    const upSecs = depth / d.rise;
    const need = (d.oxygenDrain + d.riseDrain + depth * d.depthDrain) * upSecs * reserve + 4;
    const rise = dv.oxygen < need || depth > depthM * 18;
    let best = null as null | { x: number; y: number };
    let bd = 1e9;
    for (const f of st.fish) {
      if (!f.alive || f.y < dv.y - 40 || f.y > dv.y + 260) continue;
      const dist = Math.abs(f.x - dv.x) + (f.y - dv.y) * 0.4;
      if (dist < bd) { bd = dist; best = f; }
    }
    let left = false, right = false;
    if (best) { left = best.x < dv.x - 6; right = best.x > dv.x + 6; }
    for (const j of st.jellies) {
      if (Math.abs(j.y - dv.y) < 70 && Math.abs(j.x - dv.x) < 60) { left = j.x > dv.x; right = !left; }
    }
    stepDive(st, { left, right, rise }, dt);
  }
  return { surfaced: st.phase === "surfaced", score: st.diver.score };
}

const rows: Array<[string, number, number, number, number]> = [
  ["first dive, shallow", 45, 1.4, 0, 0],
  ["first dive, greedy", 100, 1.15, 0, 0],
  ["2 upgrades each", 100, 1.15, 2, 2],
  ["5 upgrades each", 130, 1.15, 5, 5],
];
for (const [name, depth, reserve, tank, line] of rows) {
  const rs = Array.from({ length: 120 }, () => dive(depth, reserve, tank, line));
  const ok = rs.filter((r) => r.surfaced);
  const avg = ok.length ? ok.reduce((a, r) => a + r.score, 0) / ok.length : 0;
  const stars = ok.length ? ok.reduce((a, r) => a + starsFor(r.score), 0) / ok.length : 0;
  console.log(`${name.padEnd(22)} surfaced ${Math.round((ok.length / rs.length) * 100)}%  avg catch ${avg.toFixed(0)}  avg stars ${stars.toFixed(1)}`);
}
