import { bindHold, type Axis } from "../input/pad";
import { config } from "../sim/config";
import { currentBest } from "../sim/save";
import type { DiveState } from "../sim/types";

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
  const air = span("air", `${texts.oxygen} ${config.dive.oxygen}`);
  const meter = document.createElement("span");
  meter.id = "meter";
  const fill = document.createElement("i");
  fill.id = "air-fill";
  meter.append(fill);
  const score = span("score", `${texts.score} 0`);
  const depth = span("depth", `${texts.depth} 0${texts.meters}`);
  const best = span("best", `${texts.best} ${currentBest()}`);
  top.append(air, meter, score, depth, best);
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
  panel.append(title, body, again);
  nodes = { air, fill, meter, score, depth, best, panel, title, body, again };
}

export function paintHud(state: DiveState): void {
  if (!nodes) {
    return;
  }
  const oxygen = Math.max(0, state.diver.oxygen);
  const pct = Math.round((oxygen / config.dive.oxygen) * 100);
  nodes.air.textContent = `${texts.oxygen} ${Math.ceil(oxygen)}`;
  nodes.fill.style.width = `${pct}%`;
  nodes.meter.classList.toggle("low", pct < 30);
  nodes.score.textContent = `${texts.score} ${state.diver.score}`;
  nodes.depth.textContent = `${texts.depth} ${depthMeters(state.diver.y)}${texts.meters}`;
  nodes.best.textContent = `${texts.best} ${currentBest()}`;
}

export function showReady(): void {
  setPanel(texts.title, texts.hint, texts.start);
}

export function showResult(state: DiveState, bestScore: number): void {
  const won = state.phase === "surfaced";
  const title = won ? texts.surfaced : texts.drowned;
  const extra = won ? texts.banked : texts.lost;
  const body = `${texts.caught} ${state.diver.score}. ${texts.best} ${bestScore}. ${extra}`;
  setPanel(title, body, texts.again);
}

export function hidePanel(): void {
  if (!nodes) {
    return;
  }
  nodes.panel.hidden = true;
}

function setPanel(title: string, body: string, button: string): void {
  if (!nodes) {
    return;
  }
  nodes.title.textContent = title;
  nodes.body.textContent = body;
  nodes.again.textContent = button;
  nodes.panel.hidden = false;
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
