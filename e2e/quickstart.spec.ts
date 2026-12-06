import { test, expect } from "@playwright/test";

/**
 * 10% OFF popup: a new visitor gives their number (saved via /api/lead) and
 * the WELCOME10 discount unlocks. /api/lead is stubbed so no DB is needed.
 */
test.describe("10% OFF lead capture", () => {
  test("new visitor unlocks WELCOME10", async ({ page }) => {
    let leadBody: Record<string, unknown> | null = null;
    await page.route("**/api/lead", async (route) => {
      leadBody = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          visitor: { phone: "9876543210", kind: "new", eligible: true, expired: [], active: [] },
        }),
      });
    });

    await page.goto("/");
    const dialog = page.getByRole("dialog", { name: /10% off/i });
    await expect(dialog).toBeVisible({ timeout: 8000 });

    await dialog.getByRole("button", { name: /netflix/i }).click();
    await dialog.getByLabel(/whatsapp number/i).fill("9876543210");
    await dialog.getByRole("button", { name: /unlock 10% off/i }).click();

    await expect(page.getByText(/10% OFF unlocked/i)).toBeVisible();
    expect(leadBody).toMatchObject({ phone: "9876543210", interest: "Netflix" });
  });

  test("customer with an expired plan sees the renewal popup first", async ({ page }) => {
    await page.route("**/api/lead", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          visitor: {
            phone: "9876543210",
            kind: "customer",
            eligible: false,
            expired: [{ service: "Prime Video", on: "2026-11-20T00:00:00.000Z" }],
            active: [],
          },
        }),
      })
    );

    await page.goto("/");
    const dialog = page.getByRole("dialog", { name: /10% off/i });
    await expect(dialog).toBeVisible({ timeout: 8000 });
    await dialog.getByLabel(/whatsapp number/i).fill("9876543210");
    await dialog.getByRole("button", { name: /unlock 10% off/i }).click();

    await expect(page.getByText(/your plan has expired/i)).toBeVisible();
    await page.getByRole("button", { name: /continue to website/i }).click();
    await expect(page.getByText(/welcome back/i).first()).toBeVisible();
  });
});
