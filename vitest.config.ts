import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  cacheDir: path.resolve(__dirname, ".vitest-temp"),
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    deps: { optimizer: { web: { enabled: false } } },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
