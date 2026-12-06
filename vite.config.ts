import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// BUILD_TARGET=hub (default) or cg picks the @geenius/shell adapter; the other build's code is never bundled.
const target = process.env.BUILD_TARGET === "cg" ? "cg" : "hub";

// The CrazyGames build loads their SDK (v3) from the page; the hub build never does. ByteBrew keys (VITE_BYTEBREW_*) are read from the build environment only.
const cgSdk = { name: "cg-sdk", transformIndexHtml: () => [{ tag: "script", attrs: { src: "https://sdk.crazygames.com/crazygames-sdk-v3.js" }, injectTo: "head-prepend" as const }] };

export default defineConfig({
  base: "./",
  plugins: target === "cg" ? [cgSdk] : [],
  build: { target: "es2022", chunkSizeWarningLimit: 1500, outDir: target === "cg" ? "dist-cg" : "dist" },
  resolve: { alias: { "@geenius/shell": fileURLToPath(new URL(`../geenius-hub/shell/${target}.js`, import.meta.url)) } },
  define: { __PLATFORM__: JSON.stringify(target === "cg" ? "crazygames" : "hub"), __ADS_ENABLED__: JSON.stringify(false) },
});
