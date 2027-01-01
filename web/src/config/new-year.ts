import { BOXING_DAY } from "@/config/boxing-day";
import type { SaleWords } from "@/config/vip-sale-v2";

/*
 * The New Year Sale page (/new-year-sale, user, 2027-01-01), in place of the Boxing Day page: the same layout
 * (components/sale/boxing-day.tsx) in navy and gold (class "vip vbx vny" on <html>, styles/page-new-year-look.css),
 * told around "buy 1 get 1 free" on selected packages and the same free $512 gift.
 *
 * Its price list is WooCommerce's own (lib/new-year.ts), not a typed copy: the prices and offer labels were set there
 * from the team's planning sheet (tab "Price list and offers", New Year 2027) with cms/campaigns/new-year-prices.php.
 * The words follow that sheet's lines: "From January 1, for a limited time" (no last day, no countdown), "Buy 1 get 1
 * free on selected packages", "Pay the regular price of one package and receive a second package of the same
 * treatment". The sheet calls the sale "The January Edit"; the page is named "New Year Sale" on the user's request.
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
  button: "Shop the New Year Sale",
  gift: "See your free gift",
};

export const NEW_YEAR_SALE: SaleWords = {
  ...BOXING_DAY,
  page: { ...BOXING_DAY.page, logo: "/assets/icons/logo-new-year.svg", name: "New Year Sale", heading: ["New Year", "Sale"], nav: "New Year prices", navLabel: "New Year Sale page", ended: "The New Year Sale has ended", event: "new_year_sale", empty: "Your list is empty. Add a treatment from the New Year price list to see your total.", total: "Your total" },
  title: "New Year Sale 2027: Buy 1 Get 1 Free on Selected Packages | NewDermaMed Toronto",
  description: "The NewDermaMed New Year Sale, from January 1 for a limited time, at our Uptown and Downtown Toronto clinics. Buy 1 get 1 free on selected treatment packages, and a free $512 gift with selected packages: an Exosome treatment and two home care gifts.",
  bar: ["New Year Sale, from January 1", "New clients welcome", "Free $512 gift with selected packages: Exosome clinic treatment + 2 home care gifts"],
  barPhone: ["From January 1", "New clients welcome"],
  list: { ...BOXING_DAY.list, lead: "The New Year Sale", strong: "price list", text: "Prices shown as they are. No code needed. From January 1, for a limited time." },
  terms: `New Year Sale, from January 1, 2027, for a limited time, at both clinics. Buy 1 get 1 free: on the packages marked “Buy 1 get 1 free”, you pay the regular price of one package and receive a second package of the same treatment. Other offers vary by treatment and package. The free $512 gift (one Exosome + 360° Retinol treatment in clinic, one Crystal Fiber Mask and two Oxybiome makeup removers) comes only with the packages marked “+ $512 free” on the price list. The “+ $512” beside a saving is the regular value of this gift. One gift per client, while quantities last, collected in clinic once your clinician confirms the treatment suits your skin. Prices in CAD, before tax. Individual results may vary.`,
};
