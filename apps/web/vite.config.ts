import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

const coreDir = resolve(__dirname, "../../packages/core");

/**
 * Follows the whole core folder. It is outside the Vite root, where Vite follows each file on
 * its own and loses the ones that git deletes and creates again.
 */
const watchCore: Plugin = {
  name: "watch-core",
  configureServer(server) {
    server.watcher.add([
      resolve(coreDir, "src"),
      resolve(coreDir, "templates"),
    ]);
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), watchCore],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      // Source instead of dist, so a renderer change shows up in the open editor.
      "@ats-resume/core/examples": resolve(coreDir, "examples"),
      "@ats-resume/core/templates": resolve(coreDir, "templates"),
      "@ats-resume/core": resolve(coreDir, "src/index.ts"),
    },
  },
});
