/** ByteBrew (both builds) plus the shell's own tracker (the hub build's geenius.fun beacon; the CrazyGames shell drops it). No keys at build time = ByteBrew never loads. Keys come from VITE_BYTEBREW_GAME_ID and VITE_BYTEBREW_SDK_KEY in the build environment only. */
import shell from "@geenius/shell";

const GAME_ID = (import.meta.env.VITE_BYTEBREW_GAME_ID as string | undefined)?.trim();
const KEY = (import.meta.env.VITE_BYTEBREW_SDK_KEY as string | undefined)?.trim();
type BB = { newCustomEvent(name: string, value: object): void };
let sdk: BB | null = null;
const queue: Array<[string, object]> = [];

export function initAnalytics(version: string): void {
  if (!KEY || !GAME_ID) return;
  import("bytebrew-web-sdk").then((m) => {
    m.ByteBrew.initializeByteBrew(GAME_ID, KEY, version);
    sdk = m.ByteBrew as BB;
    for (const [n, p] of queue.splice(0)) send(n, p);
  }).catch(() => { queue.length = 0; });
}

function send(name: string, props: object): void { try { sdk?.newCustomEvent(name, props); } catch { /* analytics never breaks the game */ } }

/** One game event: name plus flat props. */
export function track(name: string, props: Record<string, string | number | boolean> = {}): void {
  shell.track(name, props);
  if (!KEY || !GAME_ID) return;
  if (sdk) send(name, props); else if (queue.length < 100) queue.push([name, props]);
}
