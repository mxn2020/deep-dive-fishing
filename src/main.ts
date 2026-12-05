import Phaser from "phaser";
import { nullAds } from "./ads/nullAds";
import { PlayScene } from "./game/play";
import { bindKeys, resetPad } from "./input/pad";
import { localPlatform } from "./platform/localPlatform";
import { config } from "./sim/config";
import { loadSave, recordDive } from "./sim/save";
import { hidePanel, mountHud, onAction, onDiveEnd, showResult } from "./ui/hud";

const ads = nullAds();
const platform = localPlatform();

loadSave();
mountHud();
bindKeys();

onDiveEnd((state) => {
  const next = recordDive(loadSave(), state);
  showResult(state, next.best);
});

let game!: Phaser.Game;

onAction(() => {
  hidePanel();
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

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    return;
  }
});
