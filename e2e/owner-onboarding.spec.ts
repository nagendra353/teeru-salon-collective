import { test, expect } from "@playwright/test";

test.describe("owner onboarding", () => {
  test("redirects unauthenticated owners to login", async ({ page }) => {
    await page.goto("/owner/onboarding");
    await expect(page).toHaveURL(/\/owner\/login/, { timeout: 15000 });
  });

  test("keeps the Teeru onboarding form protected and exposes the required route", async ({ page }) => {
    await page.goto("/owner/onboarding");
    await expect(page).toHaveURL(/\/owner\/login/);
  });
});

