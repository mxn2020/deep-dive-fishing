import { bindHold, type Axis } from "../input/pad";
import { config } from "../sim/config";
import { currentBest } from "../sim/save";
import { buy, costOf, starsFor, type Upgrade } from "../sim/shop";
import { isMuted, toggleMute } from "../audio/tones";
import type { DiveState, SaveData } from "../sim/types";

const texts = config.texts;

interface Nodes {
  air: HTMLElement;
  fill: HTMLElement;
  meter: HTMLElement;
  score: HTMLElement;
  depth: HTMLElement;
  best: HTMLElement;
  panel: HTMLElement;
  title: HTMLElement;
  body: HTMLElement;
  again: HTMLButtonElement;
  steps: HTMLElement;
  stars: HTMLElement;
  shop: HTMLElement;
  mute: HTMLButtonElement;
}

let diveStart = 0;
let saveRef: SaveData | null = null;
let onBuy: (save: SaveData) => void = () => {};

export function onShop(fn: (save: SaveData) => void): void {
  onBuy = fn;
}

let nodes: Nodes | null = null;
let action: () => void = () => {};
let endHook: (state: DiveState) => void = () => {};

export function onAction(fn: () => void): void {
  action = fn;
}

export function onDiveEnd(fn: (state: DiveState) => void): void {
  endHook = fn;
}

export function finishDive(state: DiveState): void {
  endHook(state);
}

export function mountHud(): void {
  const top = must("#top");
  const bar = must("#bar");
  const hint = must("#hint");
  const panel = must("#panel");
  hint.textContent = texts.hint;
  const airBox = document.createElement("span");
  airBox.id = "airbox";
  const air = document.createElement("b");
  air.id = "air";
  const meter = document.createElement("i");
  meter.id = "meter";
  const fill = document.createElement("u");
  fill.id = "air-fill";
  meter.append(fill);
  airBox.append(air, meter);
  const score = span("score", `${texts.score} 0`);
  const depth = span("depth", `${texts.depth} 0${texts.meters}`);
  const best = span("best", `${texts.best} ${currentBest()}`);
  const mute = document.createElement("button");
  mute.type = "button";
  mute.id = "mute";
  mute.setAttribute("aria-label", texts.sound);
  const paintMute = (): void => { mute.textContent = isMuted() ? "\u{1F507}" : "\u{1F50A}"; };
  mute.addEventListener("click", () => { toggleMute(); paintMute(); });
  paintMute();
  top.append(airBox, score, depth, best, mute);
  const rise = holdButton(texts.rise, "rise");
  rise.className = "alt";
  bar.append(holdButton(texts.left, "left"), rise, holdButton(texts.right, "right"));
  const title = document.createElement("h2");
  title.id = "result-title";
  const body = document.createElement("p");
  body.id = "result-body";
  const again = document.createElement("button");
  again.type = "button";
  again.id = "again";
  again.textContent = texts.start;
  again.addEventListener("click", () => {
    action();
  });
  const stars = document.createElement("p");
  stars.id = "end-stars";
  const steps = document.createElement("ol");
  steps.id = "steps";
  for (const line of [texts.step1, texts.step2, texts.step3]) {
    const li = document.createElement("li");
    li.textContent = line;
    steps.append(li);
  }
  const shop = document.createElement("div");
  shop.id = "shop";
  panel.append(title, stars, steps, body, shop, again);
  nodes = { air, fill, meter, score, depth, best, panel, title, body, again, steps, stars, shop, mute };
}

export function paintHud(state: DiveState): void {
  if (!nodes) {
    return;
  }
  const oxygen = Math.max(0, state.diver.oxygen);
  const pct = Math.round((oxygen / state.maxOxygen) * 100);
  nodes.air.textContent = `${texts.oxygen} ${Math.ceil(oxygen)}`;
  nodes.fill.style.width = `${pct}%`;
  nodes.meter.classList.toggle("low", pct < 30);
  nodes.score.textContent = `${texts.score} ${state.diver.score}`;
  nodes.depth.textContent = `${texts.depth} ${depthMeters(state.diver.y)}${texts.meters}`;
  nodes.best.textContent = `${texts.best} ${currentBest()}`;
  const hint = document.querySelector("#hint");
  if (hint instanceof HTMLElement) {
    hint.classList.toggle("quiet", state.phase !== "dive" || performance.now() - diveStart > 5000);
  }
}

export function markDiveStart(): void {
  diveStart = performance.now();
}

export function showReady(save: SaveData): void {
  setPanel(texts.title, "", texts.start, true, save, 0);
}

export function showResult(state: DiveState, bestScore: number, save: SaveData): void {
  const won = state.phase === "surfaced";
  const title = won ? texts.surfaced : texts.drowned;
  const extra = won ? texts.banked : texts.lost;
  const body = `${texts.caught} ${state.diver.score} \u00b7 ${texts.best} ${bestScore}. ${extra}`;
  setPanel(title, body, texts.again, false, save, starsFor(state.diver.score));
}

export function hidePanel(): void {
  if (!nodes) {
    return;
  }
  nodes.panel.hidden = true;
}

function setPanel(title: string, body: string, button: string, first: boolean, save: SaveData, stars: number): void {
  if (!nodes) {
    return;
  }
  saveRef = save;
  nodes.steps.hidden = !first;
  nodes.stars.hidden = first;
  nodes.stars.textContent = "\u2605".repeat(stars) + "\u2606".repeat(config.shop.stars.length - stars);
  nodes.body.hidden = body === "";
  paintShop();
  nodes.title.textContent = title;
  nodes.body.textContent = body;
  nodes.again.textContent = button;
  nodes.panel.hidden = false;
}

function paintShop(): void {
  if (!nodes || !saveRef) {
    return;
  }
  const save = saveRef;
  const head = document.createElement("p");
  head.className = "coins";
  head.textContent = `${texts.coins} ${save.coins}`;
  nodes.shop.replaceChildren(head);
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
        paintShop();
      }
    });
    nodes.shop.append(b);
  }
}

function depthMeters(y: number): number {
  const depth = Math.max(0, y - config.dive.surfaceY);
  return Math.round(depth / 18);
}

function span(id: string, text: string): HTMLSpanElement {
  const el = document.createElement("span");
  el.id = id;
  el.textContent = text;
  return el;
}

function holdButton(label: string, axis: Axis): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });
  bindHold(button, axis);
  return button;
}

function must(selector: string): HTMLElement {
  const node = document.querySelector(selector);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${selector}`);
  }
  return node;
}
