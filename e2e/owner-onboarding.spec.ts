import { test, expect } from "@playwright/test";
import { waitForHydration } from "./helpers/hydration";

test.describe("owner onboarding", () => {
  test("redirects unauthenticated owners to login", async ({ page }) => {
    await page.goto("/owner/onboarding");
    await expect(page).toHaveURL(/\/owner\/login/, { timeout: 15000 });
  });

  test("keeps the Teeru onboarding form protected and exposes the required route", async ({
    page,
  }) => {
    await page.goto("/owner/onboarding");
    await expect(page).toHaveURL(/\/owner\/login/);
  });

  test("owner can save location, toggle salon visibility, and log out", async ({
    page,
    request,
  }) => {
    const id = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const email = `owner-controls-${id}@example.test`;
    const password = "OwnerControls123!";
    const apiOrigin = `http://127.0.0.1:${process.env.TEST_API_PORT ?? "8788"}`;
    const signup = await request.post(`${apiOrigin}/api/teeru/auth/signup`, {
      data: {
        name: "Controls Owner",
        email,
        phone: "9876543210",
        salonName: "Controls Salon",
        role: "salon_owner",
        password,
      },
    });
    expect(signup.ok(), await signup.text()).toBeTruthy();
    const cookie = signup.headers()["set-cookie"]?.match(/teeru_session=([^;]+)/)?.[1];
    expect(cookie).toBeTruthy();
    await page
      .context()
      .addCookies([
        {
          name: "teeru_session",
          value: decodeURIComponent(cookie!),
          domain: "127.0.0.1",
          path: "/",
        },
      ]);
    await page.goto("/owner/onboarding");
    await expect(page).toHaveURL(/\/owner\/onboarding/);
    const hours = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ].map((day) => ({ day, open: day !== "Sunday", from: "09:00", to: "19:00" }));
    const save = await request.put(`${apiOrigin}/api/teeru/owner/salon`, {
      headers: { cookie: `teeru_session=${cookie}` },
      data: {
        name: "Controls Salon",
        phone: "9876543210",
        address: "12 Test Street",
        city: "Hyderabad",
        locality: "Tellapur",
        pinCode: "500075",
        type: "Unisex",
        tradeLicence: "LIC-CONTROLS",
        gstin: "",
        holidays: [],
        hours,
        services: [{ name: "Haircut", price: "500", duration: "30" }],
        employees: [],
      },
    });
    expect(save.ok(), await save.text()).toBeTruthy();
    await page.goto("/owner/dashboard");
    await waitForHydration(page);
    await expect(page.getByLabel("Salon location URL")).toBeVisible();
    await expect(page.getByRole("button", { name: /Salon (live|offline)/ })).toBeEnabled();
    await page.getByLabel("Salon location URL").fill("https://www.google.com/maps/place/Teeru");
    await expect(page.getByRole("button", { name: "Save location" })).toBeEnabled();
    await page.getByRole("button", { name: "Save location" }).click();
    await expect(page.getByLabel("Salon location URL")).toHaveValue(
      "https://www.google.com/maps/place/Teeru",
    );
    const visibilityButton = page.getByRole("button", { name: /Salon (live|offline)/ });
    await expect(visibilityButton).toBeEnabled();
    const initialVisibility = await visibilityButton.innerText();
    const expectedAfterFirstToggle = initialVisibility.includes("live")
      ? "Salon offline"
      : "Salon live";
    const firstToggleResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/teeru/owner/salon") &&
        response.request().method() === "PATCH",
    );
    await visibilityButton.click();
    const firstToggleResponse = await firstToggleResponsePromise;
    expect(firstToggleResponse.ok(), await firstToggleResponse.text()).toBeTruthy();
    await expect(page.getByRole("button", { name: expectedAfterFirstToggle })).toBeVisible();
    const expectedAfterSecondToggle = initialVisibility.includes("live")
      ? "Salon live"
      : "Salon offline";
    const secondToggleResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/teeru/owner/salon") &&
        response.request().method() === "PATCH",
    );
    await page.getByRole("button", { name: expectedAfterFirstToggle }).click();
    const secondToggleResponse = await secondToggleResponsePromise;
    expect(secondToggleResponse.ok(), await secondToggleResponse.text()).toBeTruthy();
    await expect(page.getByRole("button", { name: expectedAfterSecondToggle })).toBeVisible();
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/owner\/login/);
  });
});
