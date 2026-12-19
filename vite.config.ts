// @lovable.dev/vite-tanstack-config already includes the framework plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  server: {
    proxy: {
      "/api": {
        target: `http://127.0.0.1:${process.env.TEST_API_PORT ?? "8788"}`,
        changeOrigin: true,
      },
    },
  },
  preview: {
    proxy: {
      "/api": {
        target: `http://127.0.0.1:${process.env.TEST_API_PORT ?? "8788"}`,
        changeOrigin: true,
      },
    },
  },
  tanstackStart: {
    server: { entry: "./src/server.ts" },
  },
});
