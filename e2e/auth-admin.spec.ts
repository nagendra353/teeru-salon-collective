import { test, expect } from "@playwright/test";
import { waitForHydration } from "./helpers/hydration";

const runId = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
const email = `e2e-${runId}@example.test`;
const phone = `9${String(Math.floor(Math.random() * 1_000_000_00)).padStart(9, "0")}`;
const password = "E2ePass123!!";

test("customer signup reaches profile and preserves details", async ({ page }) => {
  await page.goto("/customer/signup");
  await waitForHydration(page);
  await page.locator('form[data-hydration-state="ready"]').waitFor();
  await page.waitForSelector("#full-name");
  await page.locator("#full-name").fill("E2E Customer");
  await page.locator("#email").fill(email);
  await page.locator("#phone").fill(phone);
  await page.locator("#city").selectOption({ label: "Hyderabad" });
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/salons|\/profile/, { timeout: 15000 });
  const skip = page.getByRole("button", { name: /skip/i });
  if (await skip.isVisible().catch(() => false)) await skip.click();
  await page.goto("/profile");
  await expect(page.getByLabel("Full name")).toHaveValue("E2E Customer");
});
test("admin routes reject unauthenticated access", async ({ page }) => {
  await page.goto("/admin/dashboard");
  await expect(page).toHaveURL(/login/);
});


