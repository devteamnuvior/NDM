import { expect, test, type Page } from "@playwright/test";
import { NEXT_URL } from "../playwright.config";
import { optionOf } from "./price-list";

/** The direct checkout link of the emails: /buy?item=<product ID>-<variation ID>. */
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("ndm-cart") ?? "[]") as { key: string; qty: number; price: number }[]);

test("a buy link puts one package in the cart and opens the checkout, also when opened twice", async ({ page }) => {
  const o = await optionOf("Standard Contour Areas", "2 Syringes");
  for (let i = 0; i < 2; i++) {
    await page.goto(`${NEXT_URL}/buy?item=${o.productId}-${o.variationId}`);
    await expect(page).toHaveURL(`${NEXT_URL}/checkout`);
    await expect.poll(async () => (await saved(page)).map((l) => [l.key, l.qty, l.price])).toEqual([[`wc:${o.productId}:${o.variationId}`, 1, o.price]]);
  }
});

test("a buy link for something that is not on the price list opens the Boxing Day page", async ({ page }) => {
  for (const item of ["54-999999", "abc"]) {
    await page.goto(`${NEXT_URL}/buy?item=${item}`);
    await expect(page).toHaveURL(`${NEXT_URL}/boxing-day`);
    expect(await saved(page)).toEqual([]);
  }
});
