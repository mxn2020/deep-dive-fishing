export type Axis = "left" | "right" | "rise";

const holds: Record<Axis, number> = {
  left: 0,
  right: 0,
  rise: 0,
};

const downKeys = new Set<string>();

const keys: Record<string, Axis | undefined> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "rise",
  Space: "rise",
  KeyA: "left",
  KeyD: "right",
  KeyW: "rise",
};

export function press(axis: Axis): void {
  holds[axis] += 1;
}

export function release(axis: Axis): void {
  holds[axis] = Math.max(0, holds[axis] - 1);
}

export function held(axis: Axis): boolean {
  return holds[axis] > 0;
}

export function resetPad(): void {
  holds.left = 0;
  holds.right = 0;
  holds.rise = 0;
  downKeys.clear();
}

export function readIntent(): { left: boolean; right: boolean; rise: boolean } {
  return {
    left: held("left"),
    right: held("right"),
    rise: held("rise"),
  };
}

export function bindKeys(): void {
  window.addEventListener("keydown", (event) => {
    const axis = keys[event.code];
    if (!axis) {
      return;
    }
    event.preventDefault();
    if (event.repeat || downKeys.has(event.code)) {
      return;
    }
    downKeys.add(event.code);
    press(axis);
  });
  window.addEventListener("keyup", (event) => {
    const axis = keys[event.code];
    if (!axis || !downKeys.has(event.code)) {
      return;
    }
    downKeys.delete(event.code);
    release(axis);
  });
  window.addEventListener("blur", () => {
    resetPad();
  });
}

export function bindHold(el: HTMLElement, axis: Axis): void {
  const down = (event: PointerEvent): void => {
    event.preventDefault();
    el.setPointerCapture(event.pointerId);
    press(axis);
  };
  const up = (event: PointerEvent): void => {
    if (el.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
    release(axis);
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
}
