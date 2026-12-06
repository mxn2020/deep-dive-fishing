import Phaser from "phaser";
import shell from "@geenius/shell";
import { suspendAudio, unlockAudio } from "./audio/tones";
import { initAnalytics, track } from "./platform/analytics";
import { saveSave } from "./sim/save";
import { starsFor } from "./sim/shop";
import { nullAds } from "./ads/nullAds";
import { PlayScene } from "./game/play";
import { bindKeys, resetPad } from "./input/pad";
import { localPlatform } from "./platform/localPlatform";
import { config } from "./sim/config";
import { loadSave, recordDive } from "./sim/save";
import { hidePanel, mountHud, onAction, onDiveEnd, onShop, showResult } from "./ui/hud";

shell.init({ gameId: "deep-dive-fishing", version: "0.2.0" });
initAnalytics("0.2.0");
const ads = nullAds();
const platform = localPlatform();

loadSave();
mountHud();
bindKeys();

onDiveEnd((state) => {
  const next = recordDive(loadSave(), state);
  shell.gameplay.stop();
  const won = state.phase === "surfaced";
  track(won ? "level_complete" : "level_fail", { level: 1, score: state.diver.score, stars: starsFor(state.diver.score), dives: next.dives });
  track("best_score", { value: next.best });
  showResult(state, next.best, next);
});

let game!: Phaser.Game;

onShop((save) => saveSave(save));

onAction(() => {
  unlockAudio();
  hidePanel();
  shell.gameplay.start();
  track("level_start", { level: 1 });
  resetPad();
  const scene = game.scene.getScene("play");
  if (scene instanceof PlayScene) {
    scene.begin();
  }
});

game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: config.dive.width,
  height: config.dive.height,
  backgroundColor: config.palette.abyss,
  banner: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [PlayScene],
});

const setPause = (on: boolean): void => {
  const scene = game.scene.getScene("play");
  if (scene instanceof PlayScene) {
    scene.setPaused(on);
  }
  if (on) {
    suspendAudio();
    resetPad();
  } else {
    unlockAudio();
  }
};
window.addEventListener("blur", () => setPause(true));
window.addEventListener("focus", () => setPause(false));
document.addEventListener("visibilitychange", () => setPause(document.hidden));
shell.onPause(() => setPause(true));
shell.onResume(() => setPause(false));
shell.loading.done();
if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { ddGame: game });

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    return;
  }
});
