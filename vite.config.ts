import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const git = (cmd: string) => { try { return execSync(`git ${cmd}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; } };
const version: string = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")).version;
// CI provides GITHUB_SHA; locally ask git and mark uncommitted changes.
const sha = process.env.GITHUB_SHA || git("rev-parse HEAD") || "dev";
const dirty = !process.env.GITHUB_SHA && git("status --porcelain") !== "";

// Relative base so the build works on any GitHub Pages path (user.github.io/<repo>/).
export default defineConfig({
  base: "./",
  build: { target: "es2022", chunkSizeWarningLimit: 2500 },
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __BUILD_SHA__: JSON.stringify(sha),
    __BUILD_DIRTY__: JSON.stringify(dirty),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
});
