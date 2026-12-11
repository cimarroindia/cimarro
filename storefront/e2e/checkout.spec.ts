import { expect, test } from "@playwright/test";

test("Home -> Product -> Add to Bag -> Checkout -> Order Success", async ({ page }) => {
  // 1. Home page loads
  await page.goto("/");
  await expect(page.getByText("SHOP BY")).toBeVisible();

  // 2. Navigate to first product
  await page.locator('a[href^="/product/"]').first().click();
  await expect(page).toHaveURL(/\/product\//);

  // 3. Select first available size and Add to Bag
  const sizeChip = page.locator('button[aria-pressed]').first();
  await sizeChip.click();
  await page.getByRole("button", { name: "Add to Bag" }).click();
  await expect(page.getByRole("button", { name: "Go to Bag" })).toBeVisible();

  // 4. Go to Bag and proceed to Checkout
  await page.getByRole("button", { name: "Go to Bag" }).click();
  await expect(page).toHaveURL("/bag");
  await page.getByRole("link", { name: "Proceed to Checkout" }).click();

  // 5. Guest-with-phone gate if redirected to /login or on /checkout
  if (page.url().includes("/login")) {
    await page.getByRole("button", { name: "Continue as guest" }).click();
  }
  const phoneInput = page.getByPlaceholder("98XXXXXXXX");
  if (await phoneInput.isVisible()) {
    await phoneInput.fill("9820112233");
    await page.getByRole("button", { name: "Continue to Checkout" }).click();
  }

  // 6. Step 1 -> Step 2 -> Step 3 -> Place Order
  await page.getByRole("button", { name: "Deliver to this Address" }).click();
  await page.getByPlaceholder("yourname@okicici").fill("aarav@okicici");
  await page.getByRole("button", { name: "Continue to Review" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Place Order" }).click();

  // 7. Order Confirmed
  await expect(page.getByText("Order Confirmed")).toBeVisible();
});
