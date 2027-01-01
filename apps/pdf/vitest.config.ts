import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Two files use Chromium, and the first use unpacks it. At the same time, one would run the
    // file that the other is still writing (ETXTBSY).
    fileParallelism: false,
  },
  resolve: {
    // Source instead of dist, so the tests do not depend on a build.
    alias: [
      {
        find: /^@ats-resume\/core$/,
        replacement: fileURLToPath(
          new URL("../../packages/core/src/index.ts", import.meta.url),
        ),
      },
    ],
  },
});
