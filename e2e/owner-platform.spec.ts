import { test, expect } from "@playwright/test";

test.describe("owner platform role boundaries", () => {
  test("protects owner sales and admin credit screens", async ({ page }) => {
    await page.goto("/owner/sales");
    await expect(page).toHaveURL(/\/owner\/login/);
    await page.goto("/admin/credits");
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/owner/branches");
    await expect(page).toHaveURL(/\/owner\/login/);
    await page.goto("/admin/sales");
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/owner/ai-credits");
    await expect(page).toHaveURL(/\/owner\/login/);
  });

  test("public route does not expose private sales endpoints", async ({ request }) => {
    const api = `http://127.0.0.1:${process.env.TEST_API_PORT ?? "8788"}`;
    const sales = await request.get(`${api}/api/teeru/owner/sales`);
    const credits = await request.get(`${api}/api/teeru/owner/ai-credits`);
    expect([401, 403]).toContain(sales.status());
    expect([401, 403]).toContain(credits.status());
  });

  test("keeps the deferred branch feature out of the Phase 1 owner navigation", async ({ page }) => {
    await page.goto("/owner/login");
    await expect(page.getByRole("link", { name: "Branches" })).toHaveCount(0);
  });
});
