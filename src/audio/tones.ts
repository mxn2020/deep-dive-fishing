let ctx: AudioContext | null = null;
let muted = localStorage.getItem("deep-dive-fishing-mute") === "1";

export function isMuted(): boolean {
  return muted;
}

export function toggleMute(): boolean {
  muted = !muted;
  localStorage.setItem("deep-dive-fishing-mute", muted ? "1" : "0");
  return muted;
}

export function unlockAudio(): void {
  const Ctx = window.AudioContext;
  if (!Ctx) {
    return;
  }
  ctx = ctx ?? new Ctx();
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
}

export function suspendAudio(): void {
  if (ctx && ctx.state === "running") {
    void ctx.suspend();
  }
}

export function blip(freq: number, dur: number, gain: number): void {
  if (muted || !ctx || ctx.state !== "running") {
    return;
  }
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  osc.connect(amp);
  amp.connect(ctx.destination);
  const now = ctx.currentTime;
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.start(now);
  osc.stop(now + dur);
}
