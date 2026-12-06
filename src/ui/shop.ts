import { config } from "../sim/config";
import { buy, costOf, type Upgrade } from "../sim/shop";
import type { SaveData } from "../sim/types";

const texts = config.texts;

export function paintShop(host: HTMLElement, save: SaveData, onBuy: (save: SaveData) => void): void {
  const head = document.createElement("p");
  head.className = "coins";
  head.textContent = `${texts.coins} ${save.coins}`;
  host.replaceChildren(head);
  for (const kind of ["tank", "line"] as Upgrade[]) {
    const cost = costOf(save, kind);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "buy";
    b.textContent = `${texts[kind]} ${save[kind]}${cost === null ? ` (${texts.maxed})` : ` \u2192 ${cost}`}`;
    b.disabled = cost === null || save.coins < cost;
    b.addEventListener("click", () => {
      if (buy(save, kind)) {
        onBuy(save);
        paintShop(host, save, onBuy);
      }
    });
    host.append(b);
  }
}
