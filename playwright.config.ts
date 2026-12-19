import { defineConfig } from "@playwright/test";
export default defineConfig({ testDir: "./e2e", timeout: 30000, use: { baseURL: `http://127.0.0.1:${process.env.TEST_WEB_PORT ?? "0"}`, headless: true, launchOptions: { executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" } } });
