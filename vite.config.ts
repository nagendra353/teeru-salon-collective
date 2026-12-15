// @lovable.dev/vite-tanstack-config already includes the framework plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "./src/server.ts" },
  },
  nitro: {
    cloudflare: {
      wrangler: {
        d1_databases: [
          {
            binding: "TEERU_DB",
            database_name: "teeru_accounts",
            database_id: "f54c1e24-c243-41b3-b9ca-aaf17314a8e8",
          },
        ],
      },
    },
  },
});
