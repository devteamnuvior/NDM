import { HOLIDAY_SALE } from "@/config/holiday-sale";
import type { SaleWords } from "@/config/vip-sale-v2";
import prices from "./boxing-day-prices.json";

/*
 * The Boxing Day page (/boxing-day, user, 2026-12-23), a review build: the Holiday Sale page's header, hero look,
 * clinic and awards sections and footer (components/sale/vip-sale-v2.tsx) in the site's own blue, with no holiday
 * dressing (class "vip vbx" on <html>; user, 2026-12-23) around the
 * Boxing Day price list of the team's planning sheet ("NDM Boxing Day: team plan, website material and pricing",
 * tab "Price changed already", read Dec 22, 2026), drawn in that sheet's design "Exosome bar at the bottom".
 *
 * THE PRICES ARE A COPY OF THAT SHEET (boxing-day-prices.json), NOT WOOCOMMERCE'S: 84 rows differ from the live price
 * list. That is why the page is kept out of search engines, is linked from nowhere and its "Add to cart" does nothing.
 * Before the page goes live the Boxing Day prices must be in WooCommerce (a campaign for Dec 26 to 31) and this list
 * must be read from there, like every other price on the site.
 * The gift is left off Botox / Dysport (the plan's decision 3), although the sheet marks two of their packages.
 * Before publishing: Raymond's written approval of the prices, the gift wording, the $512 value and every claim.
 */

export type BoxOpt = { name: string; now: string; per?: string; a?: string; b?: string; was?: string; save?: string; feat?: boolean; gift?: boolean };
export type BoxItem = { id: string; name: string; now: string; sub?: string; a?: string; b?: string; was?: string; unit?: string; gift?: boolean; opts: BoxOpt[] };
export type BoxGroup = { id: string; count: string; name: string; now: string; a?: string; b?: string; was?: string; unit?: string; low?: string; gift?: boolean; items: BoxItem[]; opts: BoxOpt[] };

/** The sheet's price list; `best` is the largest saving one of its packages reaches, worked out from its two prices. */
export const BOXING_PRICES = prices as { read: string; best: number; groups: BoxGroup[] };

export const BOXING_DAY_PATH = "/boxing-day";

/** The sale's days, as the team plan gives them. */
export const BOXING_DATES = "Dec 26 to 31";

/** The gift that comes with selected packages: the words and values of the team plan. */
export const BOXING_GIFT = {
  label: "Free Exosome treatment + 2 gifts",
  value: "$512 value",
  items: [
    { tag: "In clinic", home: false, name: "Exosome + 360° Retinol treatment", text: "To help skin look smoother and brighter", value: "$399", photo: "/assets/boxing-day/vials.jpg", pos: "center" },
    { tag: "Home care", home: true, name: "Crystal Fiber Mask", text: "A hydrating sheet mask", value: "$65", photo: "/assets/boxing-day/mask-on-face.jpg", pos: "64% center" },
    { tag: "Home care", home: true, name: "2 Oxybiome makeup removers", text: "Removes makeup and cleanses in one step", value: "$48", photo: "/assets/boxing-day/oxybiome-model.jpg", pos: "center 14%" },
  ],
  terms: "On selected packages. One gift per client, while quantities last. Individual results may vary.",
};

export const BOXING_HERO = {
  pill: `${BOXING_DATES} · Uptown and Downtown`,
  plus: "+ $512 free Exosome treatment + 2 gifts",
  badge: ["Free Exosome treatment + 2 gifts", "$512 value"] as [string, string],
  sub: ["Selected packages come with ", "one Exosome treatment in our clinic and two home care gifts", ", free."] as [string, string, string],
  button: "Shop the Boxing Day sale",
  gift: "What is in the gift",
  fine: "Discounts vary by treatment. One gift per client. Terms apply. Individual results may vary.",
};

export const BOXING_DAY: SaleWords = {
  ...HOLIDAY_SALE,
  page: { ...HOLIDAY_SALE.page, logo: "/assets/icons/logo-color.svg", decor: "", name: "Boxing Day", heading: ["Boxing", "Day"], nav: "Boxing Day prices", navLabel: "Boxing Day page", ended: "The Boxing Day sale has ended", event: "boxing_day" },
  title: "Boxing Day Sale 2026: Treatment Packages | NewDermaMed Toronto",
  description: `The NewDermaMed Boxing Day sale, ${BOXING_DATES}, at our Uptown and Downtown Toronto clinics. Selected packages come with a free Exosome treatment and two home care gifts.`,
  bar: [`Boxing Day sale, ${BOXING_DATES}`, "New clients welcome", "Free Exosome treatment + 2 gifts with selected packages"],
  barPhone: [BOXING_DATES, "New clients welcome"],
  list: { ...HOLIDAY_SALE.list, lead: "The Boxing Day", strong: "price list", text: `Sale prices shown. No code needed. ${BOXING_DATES}.` },
  terms: `Boxing Day sale, ${BOXING_DATES}, at both clinics. Discounts vary by treatment. The gift (one Exosome + 360° Retinol treatment in clinic, one Crystal Fiber Mask and two Oxybiome makeup removers) comes with selected packages, the ones marked with the gift on the price list: one gift per client, while quantities last, collected in clinic once your clinician confirms the treatment suits your skin. Prices in CAD, before tax. Individual results may vary.`,
};
