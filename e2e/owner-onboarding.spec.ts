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

  test("owner can save location, toggle salon visibility, and log out", async ({ page }) => {
    const id = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const email = `owner-controls-${id}@example.test`;
    const password = "OwnerControls123!";
    await page.goto("/owner/signup");
    await page.locator("input").nth(0).fill("Controls Owner");
    await page.locator("input[type=email]").fill(email);
    await page.locator("input[type=tel]").fill("9876543210");
    await page.locator("input").nth(3).fill("Controls Salon");
    await page.locator("input[type=password]").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/owner\/onboarding/);
    const hours = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => ({ day, open: day !== "Sunday", from: "09:00", to: "19:00" }));
    const save = await page.evaluate(async (hours) => (await fetch("/api/teeru/owner/salon", { method: "PUT", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Controls Salon", phone: "9876543210", address: "12 Test Street", city: "Hyderabad", locality: "Tellapur", pinCode: "500075", type: "Unisex", tradeLicence: "LIC-CONTROLS", gstin: "", holidays: [], hours, services: [{ name: "Haircut", price: "500", duration: "30" }], employees: [] }) })).ok, hours);
    expect(save).toBeTruthy();
    await page.goto("/owner/dashboard");
    await expect(page.getByLabel("Salon location URL")).toBeVisible();
    await page.getByLabel("Salon location URL").fill("https://www.google.com/maps/place/Teeru");
    await page.getByRole("button", { name: "Save location" }).click();
    await expect(page.getByLabel("Salon location URL")).toHaveValue("https://www.google.com/maps/place/Teeru");
    await page.getByRole("button", { name: "Salon live" }).click();
    await expect(page.getByRole("button", { name: "Salon offline" })).toBeVisible();
    await page.getByRole("button", { name: "Salon offline" }).click();
    await expect(page.getByRole("button", { name: "Salon live" })).toBeVisible();
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/owner\/login/);
  });
});

