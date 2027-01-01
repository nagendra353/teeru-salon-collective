import type { Page } from "@playwright/test";

export async function waitForHydration(page: Page) {
  await page.waitForFunction(() => document.readyState === "complete", undefined, { timeout: 15000 });
}
