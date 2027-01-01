import { BOXING_DAY } from "@/config/boxing-day";
import type { SaleWords } from "@/config/vip-sale-v2";

/*
 * The New Year Sale page (/new-year-sale, user, 2027-01-01), in place of the Boxing Day page: the same layout
 * (components/sale/boxing-day.tsx) in the January blue and gold (class "vip vbx vny" on <html>,
 * styles/page-new-year-look.css and new-year-sale.css), told around "buy 1 get 1 free" on selected packages and the same free $512 gift.
 *
 * Its price list is WooCommerce's own (lib/new-year.ts), not a typed copy: the prices and offer labels were set there
 * from the team's planning sheet (tab "Price list and offers", New Year 2027) with cms/campaigns/new-year-prices.php.
 * The words follow that sheet's lines: "From January 1, for a limited time" (no last day, no countdown), "Buy 1 get 1
 * free on selected packages", "Pay the regular price of one package and receive a second package of the same
 * treatment". The page carries the sheet's own name, "The January Edit", and the words of our January Edit page (user,
 * 2027-01-01, the second change of that day; the address stays /new-year-sale).
 * Before publishing: Raymond's written approval of the prices, the wording and every claim (the sheet's own decision 6,
 * "final wording of every public offer", was still to confirm when this was written).
 */

export const NEW_YEAR_PATH = "/new-year-sale";

/** The sale's days, as the team plan gives them: a first day and no last day. */
export const NEW_YEAR_DATES = "From January 1, limited time";

/** The offer in one line, and what it means, in the plan's words. */
export const NEW_YEAR_OFFER = {
  line: "Buy 1 get 1 free on selected packages",
  means: "Pay the regular price of one package and receive a second package of the same treatment.",
};

export const NEW_YEAR_HERO = {
  button: "Shop The January Edit",
  gift: "See your free gift",
};

export const NEW_YEAR_SALE: SaleWords = {
  ...BOXING_DAY,
  page: { ...BOXING_DAY.page, logo: "/assets/icons/logo-color.svg", name: "The January Edit", heading: ["The January", "Edit"], nav: "New Year prices", navLabel: "The January Edit page", ended: "The January Edit has ended", event: "new_year_sale", empty: "Your list is empty. Add a treatment from the January Edit price list to see your total.", total: "Your total" },
  title: "The January Edit: New Year Treatment Packages | NewDermaMed Toronto",
  description: "The January Edit at NewDermaMed, from January 1 for a limited time, at our Uptown and Downtown Toronto clinics. Buy 1 get 1 free on selected packages, and a free $512 gift with others: an Exosome treatment and two home care gifts.",
  bar: ["The January Edit, from January 1", "New clients welcome", "Free $512 gift with selected packages: Exosome clinic treatment + 2 home care gifts"],
  barPhone: ["From January 1", "New clients welcome"],
  list: { ...BOXING_DAY.list, lead: "The January Edit", strong: "price list", text: "Packages marked “+ $512 free” include a free gift: an Exosome treatment in clinic and two home care gifts." },
  terms: "The January Edit, from January 1, 2027, for a limited time, at both clinics. Buy 1 get 1 free: buy one package at the regular price and receive a second one of the same package free. Discounts vary by treatment and package. The free $512 gift (one Exosome + 360° Retinol treatment in clinic, one Crystal Fiber Mask and two Oxybiome makeup removers) comes only with the packages marked “+ $512 free” on the price list; not every buy 1 get 1 free package includes it. The “+ $512” beside a saving is the regular value of this gift. One gift per client, while quantities last, collected in clinic once your clinician confirms the treatment suits your skin. Prices in CAD, before tax. Individual results may vary.",
};
