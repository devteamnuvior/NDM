import { expect, test } from "@playwright/test";
import { NEXT_URL } from "../playwright.config";
import { money, optionsOf } from "./price-list";

/** The lip filler card's price as the price list has it now: its lowest price per syringe. */
async function lipCard(): Promise<{ price: string }> {
  return { price: money(Math.min(...(await optionsOf("Lip Enhancement")).map((o) => o.price / (Number.parseInt(o.label, 10) || 1)))) };
}

/** Behaviour of the migrated Promotion page on the Next.js build. */

const OFFERS = 'section[aria-labelledby="offers"]';

test.use({ viewport: { width: 1440, height: 900 } });

test("the old address redirects; no errors; the header marks Promotion; one h1", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${NEXT_URL}/promotion.html`);
  await expect(page).toHaveURL(`${NEXT_URL}/promotion`);
  await expect(page).toHaveTitle("Promotions, NewDermaMed Toronto");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText("The January Edit specials");
  /* the menu's Promotion item opens this page, also during the VIP Sale */
  const promotion = page.locator("header nav").getByRole("link", { name: "Promotion" });
  await expect(promotion).toHaveAttribute("href", "/promotion");
  await expect(promotion).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toHaveText("Home/Promotions");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("View all offers scrolls to the list on this page", async ({ page }) => {
  await page.goto(`${NEXT_URL}/promotion`);
  const link = page.locator('section[aria-labelledby="specials"]').getByRole("link", { name: "View all offers" });
  await expect(link).toHaveAttribute("href", "#offers");
  await link.click();
  await expect(page.locator("#offers")).toBeInViewport();
  await expect(page).toHaveURL(/\/promotion(#offers)?$/);
});

test("every treatment as a card, in groups of four to a row; the buttons show one group", async ({ page }) => {
  await page.goto(`${NEXT_URL}/promotion`);
  const grid = page.locator(OFFERS);
  const cards = grid.locator("article.promo-card");
  await expect(grid.locator(".pmx-title")).toHaveText([/^Injectables/, /^Hair/, /^Skin/, /^Body & Veins/]);
  const total = await cards.count();
  expect(total).toBeGreaterThan(50);
  const lipFiller = cards.filter({ has: page.locator("h4", { hasText: /^Lip Enhancement$/ }) });
  await expect(lipFiller).toHaveCount(1);
  await expect(lipFiller).toContainText((await lipCard()).price);
  await expect(lipFiller.getByRole("link", { name: "Buy Lip Enhancement" })).toHaveAttribute("href", "/pricing#pg-dermal-fillers-h");
  /* four to a row */
  const tops = await cards.evaluateAll((els) => els.slice(0, 5).map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tops.slice(0, 4)).size).toBe(1);
  expect(tops[4]).toBeGreaterThan(tops[0]);
  /* the year's seal only on what has an offer */
  await expect(lipFiller.locator(".pmx-seal")).toHaveCount(1);

  const all = grid.getByRole("button", { name: "All" });
  const hair = grid.getByRole("button", { name: "Hair" });
  await hair.click();
  await expect(hair).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await expect(grid.locator(".pmx-title")).toHaveCount(1);
  await all.click();
  await expect(cards).toHaveCount(total);
});

test("Buy now opens that category on the pricing page", async ({ page }) => {
  await page.goto(`${NEXT_URL}/promotion`);
  await page.locator(OFFERS).locator("article.promo-card").filter({ hasText: "Microneedling (Face)" }).getByRole("link").click();
  await expect(page).toHaveURL(`${NEXT_URL}/pricing#pg-microneedling-h`);
});

test.describe("phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test("two cards to a row, no sideways scroll", async ({ page }) => {
    await page.goto(`${NEXT_URL}/promotion`);
    const cards = page.locator(`${OFFERS} article.promo-card`);
    const [a, b] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
    expect(b!.x).toBeGreaterThan(a!.x + a!.width - 1);
    expect(b!.y).toBe(a!.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  });
});
