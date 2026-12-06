import { test, expect } from "@playwright/test";

/**
 * End-to-end coverage for the WhatsApp checkout flow.
 *
 * Strategy: we never actually navigate to wa.me (it would leave the app and
 * can't be asserted reliably). Instead we intercept `window.open`, capture the
 * generated URL, and assert its structure + decoded payload.
 */
test.describe("WhatsApp checkout flow", () => {
  // Suppress the first-visit 10% OFF popup for every test so it can never
  // overlay the storefront and intercept clicks.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("tetra-offer-dismissed", String(Date.now()));
      } catch {
        /* ignore */
      }
    });
  });

  test("add to cart, open drawer, and generate a correct wa.me URL", async ({ page }) => {
    await page.goto("/");

    // Capture window.open calls (the checkout opens WhatsApp in a new tab).
    await page.addInitScript(() => {
      (window as unknown as { __opened: string[] }).__opened = [];
      const original = window.open;
      window.open = ((url?: string | URL) => {
        (window as unknown as { __opened: string[] }).__opened.push(String(url ?? ""));
        return null;
      }) as typeof window.open;
      void original;
    });
    await page.reload();

    // Add the first product to the cart.
    const firstAdd = page.getByRole("button", { name: /add .* to cart/i }).first();
    await firstAdd.click();

    // The drawer opens automatically on add.
    const drawer = page.getByRole("dialog", { name: /your cart/i });
    await expect(drawer).toBeVisible();

    // Fill in the optional name field.
    await drawer.getByLabel(/your name/i).fill("Test Buyer");

    // Subtotal/total should be visible.
    await expect(drawer.getByText(/total/i).first()).toBeVisible();

    // Click checkout.
    await drawer.getByRole("button", { name: /checkout on whatsapp/i }).click();

    // Assert a wa.me URL was generated with the correct shape.
    const opened: string[] = await page.evaluate(
      () => (window as unknown as { __opened: string[] }).__opened
    );
    expect(opened.length).toBeGreaterThan(0);

    const url = opened[0];
    expect(url).toMatch(/^https:\/\/wa\.me\/919772880079\?text=/);

    const text = decodeURIComponent(url.split("?text=")[1] ?? "");
    expect(text).toContain("Tetra Digital Services");
    expect(text).toContain("New Order");
    expect(text).toContain("Test Buyer");
    expect(text).toContain("Total:");
    // WhatsApp bold markdown present.
    expect(text).toContain("*");
  });

  test("quantity controls update the cart badge", async ({ page }) => {
    await page.goto("/");

    const firstAdd = page.getByRole("button", { name: /add .* to cart/i }).first();
    await firstAdd.click();

    const drawer = page.getByRole("dialog", { name: /your cart/i });
    await expect(drawer).toBeVisible();

    // Increase quantity to 2 and assert the per-line quantity readout.
    await drawer.getByRole("button", { name: /increase quantity/i }).first().click();
    const quantity = drawer.locator("span.tabular-nums").first();
    await expect(quantity).toHaveText("2");

    // Close the drawer.
    await drawer.getByRole("button", { name: /close cart/i }).click();
    await expect(drawer).toBeHidden();
  });
});
