import type { BeforeAfterCase } from "@/config/before-after";

/** One treatment of a category guide, as written in `config/guides/<slug>.json`. */
export interface GuideTreatment {
  /** The section's id on the page ("/skin#chemical-peels"); also the slug of the treatment's own page when it has one. */
  id: string;
  name: string;
  question: string;
  answer: string;
  body: string[];
  facts: [label: string, value: string][];
  /** What it is often considered for. Never written for a prescription treatment (Health Canada C.01.044). */
  goodFor?: string[];
  /** A prescription medicine: the page shows a note, and no uses beside its name. */
  rx?: boolean;
  photo?: [src: string, position: string];
  /** Its line on the WooCommerce price list: the category's slug, and part of the product's name (several when more than one line counts). */
  price?: { category: string; item?: string | string[] };
}

export interface GuideLongSection {
  id: "cost" | "safety" | "choose";
  question: string;
  body: string[];
  list: string[];
}

/** The words of one category guide. */
export interface GuideContent<T = GuideTreatment> {
  /** The address: "skin" is /skin. */
  slug: string;
  label: string;
  seoTitle: string;
  seoDescription: string;
  hero: { eyebrow: string; lead: string; strong: string; text: string };
  photo: { src: string; pos: string; alt: string };
  quick: [question: string, answer: string][];
  groups: { title: string; intro: string; items: T[] }[];
  sections: GuideLongSection[];
  faqs: [question: string, answer: string][];
  faqHeading: [lead: string, strong: string];
  /** Before and after: which categories of the WordPress gallery show, how many cases of each, and the name on the card when it is not the category's. */
  cases: [category: string, count: number, name?: string][];
}

/** A treatment as the page shows it: with its "from" price from WooCommerce and the address of its own page. */
export interface GuideTreatmentView extends GuideTreatment {
  /** "From $262.50"; empty when it is not on the price list or WooCommerce cannot be reached. */
  from: string;
  /** Its own page on this site; empty when WordPress has none. */
  page: string;
}

export interface GuideView extends Omit<GuideContent<GuideTreatmentView>, "cases"> {
  cases: BeforeAfterCase[];
}
