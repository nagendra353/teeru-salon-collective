// @lovable.dev/vite-tanstack-config already includes the framework plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  server: {
    proxy: {
      "/api": "http://127.0.0.1:8788",
    },
  },
  tanstackStart: {
    server: { entry: "./src/server.ts" },
  },
});
