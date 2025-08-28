import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node", //edge-runtime
    server: { deps: { inline: ["convex-test"] } },
  },
});

// https://docs.convex.dev/testing/convex-test