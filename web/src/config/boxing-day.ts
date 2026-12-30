import { HOLIDAY_SALE } from "@/config/holiday-sale";
import type { SaleWords } from "@/config/vip-sale-v2";
import prices from "./boxing-day-prices.json";
import lines from "@/config/boxing-day-lines.json";

/*
 * Since 2026-12-30 (user) this is the New Year page at /new-year: the same offers, renamed; /boxing-day sends visitors
 * here, and only the code still says "boxing". "Happy New Year" is said once per section.
 *
 * The Boxing Day page (/boxing-day, user, 2026-12-23), a review build: the Holiday Sale page's header, hero look,
 * clinic and awards sections and footer (components/sale/vip-sale-v2.tsx) in the site's own blue, with no holiday
 * dressing (class "vip vbx" on <html>; user, 2026-12-23) around the
 * Boxing Day price list of the team's planning sheet ("NDM Boxing Day: team plan, website material and pricing",
 * tab "Price changed already", read Dec 22, 2026), drawn in that sheet's design "Exosome bar at the bottom".
 *
 * THE PRICES ARE A COPY OF THAT SHEET (boxing-day-prices.json), NOT WOOCOMMERCE'S: 84 rows differ from the live price
 * list. That is why the page is kept out of search engines, is linked from nowhere and its "Add to cart" does nothing.
 * Before the page goes live the Boxing Day prices must be in WooCommerce (a campaign for Dec 24 to 31) and this list
 * must be read from there, like every other price on the site.
 * The gift shows on the Botox / Dysport packages of 120, 180 and 220 units, as the sheet marks them (user, 2026-12-24;
 * the first build left it off after the plan's decision 3). A gift beside a prescription drug's name: Raymond to confirm.
 * Before publishing: Raymond's written approval of the prices, the gift wording, the $512 value and every claim.
 */

export type BoxOpt = { name: string; now: string; per?: string; a?: string; b?: string; was?: string; save?: string; feat?: boolean; gift?: boolean };
export type BoxItem = { id: string; name: string; now: string; sub?: string; a?: string; b?: string; was?: string; unit?: string; gift?: boolean; opts: BoxOpt[] };
export type BoxGroup = { id: string; count: string; name: string; now: string; a?: string; b?: string; was?: string; unit?: string; low?: string; gift?: boolean; items: BoxItem[]; opts: BoxOpt[] };

/** The sheet's price list; `best` is the largest saving one of its packages reaches, worked out from its two prices. */
export const BOXING_PRICES = prices as { read: string; best: number; groups: BoxGroup[] };

/**
 * The WooCommerce line of a package (user, 2026-12-24: Add to cart must work): product and variation IDs from
 * config/boxing-day-lines.json, found by matching the sheet's names with the price list. Only IDs: the cart reads the
 * name and the price of the line from WooCommerce itself.
 */
const LINES = (lines as { rows: Record<string, number[]> }).rows;
export const boxingLine = (group: string, item: string, option: string): { productId: number; variationId: number } | null => {
  const ids = LINES[`${group}|${item}|${option.toLowerCase().replace(/[^a-z0-9]/g, "")}`];
  return ids ? { productId: ids[0], variationId: ids[1] } : null;
};

export const BOXING_DAY_PATH = "/new-year";

/** The sale's days, as the team plan gives them. */
export const BOXING_DATES = "Dec 24 to 31";

/** The gift that comes with selected packages: the words and values of the team plan, as slides of the gift pop-up
 *  and panels of the gift section (Pooria's revision, 2026-12-24). The photos are the user's own files, unedited. */
export const BOXING_GIFT = {
  label: "Free Exosome treatment + 2 gifts",
  value: "$512 value",
  total: "$512",
  items: [
    { home: false, where: "Clinic treatment", name: "Exosome + 360° Retinol treatment", count: "1", short: "A professional skin treatment, similar to a chemical peel.", text: "A professional skin treatment, similar to a chemical peel. It may help skin look smoother and brighter.", value: "$399", photo: "/assets/home/v3/facial-1000.webp", alt: "A facial treatment at a clinic", key: "clinic" },
    { home: true, where: "Home care", name: "Crystal Fiber Mask", count: "1", short: "", text: "A hydrating sheet mask for a facial at home.", value: "$65", photo: "/assets/boxing-day/gift-mask-on-face.jpg", alt: "A sheet mask on the face", key: "mask-on" },
    { home: true, where: "Home care", name: "Oxybiome makeup removers", count: "2", short: "", text: "Micellar water that removes makeup and cleanses the skin in one step.", value: "$48", photo: "/assets/boxing-day/gift-oxybiome-model.webp", alt: "Removing makeup with Oxybiome micellar water", key: "oxy-on" },
  ],
};

/** The header's film: a light copy (1920 x 1080; the new film of 2026-12-25, at the same address because it was emailed) of the team's explainer, asked for only when it is played. */
export const BOXING_FILM = { src: "/assets/boxing-day/boxing-day-explainer.mp4", poster: "/assets/boxing-day/boxing-day-film-blue.webp", length: "1:42" };

export const BOXING_HERO = {
  button: "Shop the sale",
  gift: "See your free gift",
};

export const BOXING_DAY: SaleWords = {
  ...HOLIDAY_SALE,
  page: { ...HOLIDAY_SALE.page, logo: "/assets/icons/logo-color.svg", decor: "", name: "New Year", heading: ["Happy", "New Year"], nav: "New Year prices", navLabel: "New Year page", ended: "The New Year sale has ended", event: "boxing_day" },
  title: "New Year Sale: Treatment Packages | NewDermaMed Toronto",
  description: `The NewDermaMed New Year sale, ${BOXING_DATES}, at our Uptown and Downtown Toronto clinics. Selected packages include a free $512 gift: an Exosome treatment and two home care gifts.`,
  bar: [`New Year sale, ${BOXING_DATES}`, "New clients welcome", "Free $512 gift with selected packages: Exosome clinic treatment + 2 home care gifts"],
  barPhone: [BOXING_DATES, "New clients welcome"],
  clinic: { ...HOLIDAY_SALE.clinic, lead: "See our clinics" },
  list: { ...HOLIDAY_SALE.list, lead: "The New Year", strong: "price list", text: `Sale prices shown. No code needed. ${BOXING_DATES}.` },
  terms: `New Year sale, ${BOXING_DATES}, 2026, at both clinics. Discounts vary by treatment and package. The free $512 gift (one Exosome + 360° Retinol treatment in clinic, one Crystal Fiber Mask and two Oxybiome makeup removers) comes only with the packages marked “+ $512 free” on the price list; the 70% off PRP packages do not include it. The “+ $512” beside a saving is the regular value of this gift. One gift per client, while quantities last, collected in clinic once your clinician confirms the treatment suits your skin. Prices in CAD, before tax. Individual results may vary.`,
};
