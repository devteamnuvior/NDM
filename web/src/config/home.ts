import { PAGES } from "@/config/routes";
import { PROCEDURES_INDEX } from "@/lib/post-links";
import { ACTIONS } from "@/config/routes";
import { START_PANELS } from "@/config/home-start";
import { TREATMENT_TABS } from "@/config/home-treatments";
import { PRODUCTS, SHOP_PAGE } from "@/config/shop";
import type { HomeCopy } from "@/types/home";
import copy from "./home-copy.json";

/**
 * Home page content. Source: the original prototype.
 *
 * The page's words are edited in WordPress (the page chosen as the homepage under Settings > Reading, see `@/lib/home`). `HOME_COPY`
 * (home-copy.json) is the built-in copy: what the page shows when WordPress cannot be reached or the
 * page is not published, what other pages show for the sections they share with the home page, and the
 * source of the one-time import (scripts/export-home.mjs).
 */
/* the JSON file holds the words; the built-in lists live elsewhere: the panels in home-start.ts, the treatment tabs in home-treatments.ts, the shop's products in shop.ts */
const words = copy as unknown as Omit<HomeCopy, "start" | "treatments" | "shop"> & {
  start: Omit<HomeCopy["start"], "panels">;
  treatments: Omit<HomeCopy["treatments"], "allTab" | "tabs">;
  shop: Omit<HomeCopy["shop"], "link" | "products">;
};
/** The first tab of the treatments carousel when WordPress does not name it. */
export const TREAT_ALL_TAB: HomeCopy["treatments"]["allTab"] = { label: "All", all: { href: "#/treatments", label: "All treatments" } };
export const HOME_COPY: HomeCopy = {
  ...words,
  start: { ...words.start, panels: START_PANELS },
  treatments: { ...words.treatments, allTab: TREAT_ALL_TAB, tabs: TREATMENT_TABS },
  shop: { ...words.shop, link: SHOP_PAGE, products: PRODUCTS },
};

/** The hero's film, and where its two buttons lead. */
export const HERO = {
  film: {
    poster: "/assets/home/v3/hero-poster-1440.webp",
    mobile: "/assets/home/v3/hero-960.mp4",
    desktop: "/assets/home/v3/hero-1600.mp4",
  },
  /* the header's three photo slides (the film's three scenes) while WordPress has no "Header photos" (user, 2026-11-17) */
  photos: [
    { desktop: "/assets/home/hero/exterior.jpg", mobile: "/assets/home/hero/exterior.jpg", alt: "The NewDermaMed clinic at night", dim: 0 },
    { desktop: "/assets/home/hero/reception.jpg", mobile: "/assets/home/hero/reception.jpg", alt: "The NewDermaMed reception", dim: 0.22 },
    { desktop: "/assets/home/hero/visia.jpg", mobile: "/assets/home/hero/visia-m.jpg", alt: "A VISIA® skin analysis at NewDermaMed", dim: 0.24 },
  ],
  primaryCta: { label: "Book Free Consultation", href: ACTIONS.book },
  secondaryHref: "#start",
};

/**
 * While the January Edit runs, the home header is the sale's (user, 2027-01-01): these words stand in place of the ones
 * typed in WordPress ("Refined, not redone."), and the second button opens the sale page. `null` brings WordPress's back.
 */
export const HERO_SALE: { tagline: string; lead: string; strong: string; intro: string; button: string; href: string; ribbons: { blue: string[]; gold: string[] } } | null = {
  tagline: "From January 1, for a limited time",
  lead: "The January",
  strong: "Edit",
  intro: "Buy 1 get 1 free, or a free $512 gift, with selected packages at both Toronto clinics.",
  button: "See the January deals",
  href: "/new-year-sale",
  /** The two crossed ribbons under the header (components/home/home-tape.tsx). */
  ribbons: {
    blue: ["The January Edit", "Buy 1 get 1 free on selected packages", "From January 1, limited time"],
    gold: ["Free $512 gift with selected packages", "New clients welcome", "Uptown and Downtown Toronto"],
  },
};

/** Where the Aptos section's second button leads, and what it says. */
export const APTOS_EXPLORE = {
  label: "Explore Aptos Thread Lift",
  page: "aptos",
} as const;

export interface ProcessStepLink {
  photoAlt: string;
  href: string;
  /** Button style: the booking button, or a plain blue pill. */
  buttonStyle: "book" | "ink";
}

/** How it works: what each of the three steps opens (their words are in the copy, their photos in the section). */
export const PROCESS_LINKS: ProcessStepLink[] = [
  {
    photoAlt: "A provider and a patient reviewing VISIA® skin analysis results",
    href: ACTIONS.book,
    buttonStyle: "book",
  },
  {
    photoAlt: "VISIA® skin analysis results on the consultation room screen",
    /* the list of every procedure: the step shows on pages that have no treatments section of their own */
    href: PROCEDURES_INDEX,
    buttonStyle: "ink",
  },
  {
    photoAlt: "A patient checking her skin in a hand mirror in the treatment chair",
    /* the two clinics on the About page, for the same reason */
    href: `${PAGES.about.path}#clinics`,
    buttonStyle: "ink",
  },
];

/** The site's general questions and answers (the blog page and the chat assistant; the home page's own are edited in WordPress). */
export const FAQS: [question: string, answer: string][] = HOME_COPY.faq.items;
