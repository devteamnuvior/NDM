import type { BeforeAfterCase } from "@/config/before-after";

/** The header of a treatment page. */
export interface TxHeroContent {
  title: [lead: string, strong: string];
  sub: string;
  hero: { desktop: string; mobile: string; position: string; alt?: string };
  /** The clinics, in one line under the intro. */
  where?: string;
  /** The current offer as a glass card under the intro. */
  offer?: { tag: string; title: string; big: [before: string, figure: string, after: string]; href: string; cta: string };
}

/** Content of the Aptos Thread Lift page. Each section of components/treatment reads its own part. */
export interface TreatmentPage {
  /** Breadcrumb trail after Home; the last one is this page. */
  crumbs: string[];
  title: TxHeroContent["title"];
  sub: string;
  hero: TxHeroContent["hero"];
  facts: [label: string, value: string][];
  /** Section bar: [section id, label], in page order. */
  nav: [id: string, label: string][];
  intro: TxIntroContent;
  /** `photo`: the steps stack on the left, joined by a line down their numbers, beside this photo (an empty `src` keeps a frame in its place). */
  steps: { tag: string; lead: string; strong: string; text: string; items: [title: string, text: string][]; photo?: { src: string; alt: string; pos?: string } };
  /** About the treatment: two parts, each beside a photo. */
  about?: TxAboutContent;
  /** Treatment areas: tall photo cards with a label each. */
  areas?: { tag: string; lead: string; strong: string; text: string; photos: { src: string; label: string; alt: string }[] };
  /** Training centre: words beside a collage of photos. */
  centre?: TxCentreContent;
  /** Compare: the heading of the thread table (`threads`). */
  versus?: { lead: string; strong: string };
  threads?: { text: string; head: string; cols: string[]; rows: string[][]; note: string };
  /** Side effects: what is normal and when to call, two cards of [title, points, note]. */
  effects?: { tag: string; lead: string; strong: string; text: string; cards: [title: string, items: string[], note: string][] };
  safety: {
    tag: string;
    lead: string;
    strong: string;
    /** `sphere`: the NAMICA badge beside the box (a file under /assets); left out, the one nuvior.com serves. */
    product: { img: string; alt: string; tag: string; name: string; note: string; sphere?: string };
    /** A photo before the words. */
    photo?: { src: string; alt: string };
    /** The licence words on the product card: the label beside the red maple leaf and the line under the product. */
    licence?: { label: string; line: string; sub: string };
    text: string[];
    safeguards: string[];
  };
  duration: {
    lead: string;
    strong: string;
    text: string;
    logo: string;
    logoAlt: string;
    stat: string;
    unit: string;
    label: string;
    note: string;
    /** A full-width band that opens from the content width to both sides as it scrolls into view. */
    bleed?: boolean;
    /** The glowing sphere on the band (a file under /assets). */
    sphere?: string;
    /** Three numbers under the band's words: [figure, label]. */
    facts?: [figure: string, label: string][];
  };
  fit: { tag: string; lead: string; strong: string; text: string; yes: string[]; no: string[]; img: string; alt: string; position: string };
  expect: { tag?: string; lead: string; strong: string; text?: string; items: [when: string, title: string, text: string][] };
  results: TxResultsContent;
  /** `photos`: a photo across the top of each card (before, after), `pos` its focus. */
  care: { lead: string; strong: string; text: string; before: string[]; after: string[]; photos?: { src: string; pos: string }[] };
  pair: {
    tag: string;
    lead: string;
    strong: string;
    text: string;
    groups: [when: string, treatments: string[]][];
    /** Menu label of each treatment that pairs well; its link comes from the route table. */
    /** `href`: the treatment's category on the Pricing page, when the price list in WooCommerce has it. */
    links: { name: string; menu: string; tag: string; img: string; line: string; href?: string }[];
  };
  prices: {
    lead: string;
    strong: string;
    intro: string;
    title: string;
    /** Cart line name and price-list category name. */
    name: string;
    category: string;
    blurb: string;
  };
  sessions: { stat: string; unit: string; text: string; chips: string[] };
  why: TxWhyContent;
  faqs: [question: string, answer: string][];
}

export interface TxIntroContent {
  /** Section id, "what" when left out. */
  id?: string;
  tag: string;
  lead: string;
  strong: string;
  /** Words on the turning badge over the photo. */
  ring?: string;
  text: string[];
  /** Short labels under the text. */
  chips?: string[];
  note?: string;
  /** A file under /assets, or a remote photo served by the clinic's site as in the prototype. */
  img: string;
  alt: string;
  position?: string;
  /** The frame's own shape ("1 / 1"), for a diagram that must show whole; left out, the usual wide frame. */
  ratio?: string;
  points: [title: string, text: string][];
  /** Centre each point's title against its text (baseline when left out). */
  mid?: boolean;
}

export interface TxResultsContent {
  lead: string;
  strong: string;
  text: string;
  /** Compare cards (a before and an after photo each). */
  cases?: BeforeAfterCase[];
  /** Or: combined photos that already show before and after; each becomes a slider split into its halves. */
  /** `dir`: how the photo is laid out, "x" side by side or "y" stacked (stacked when left out). */
  pics?: { src: string; label: string; dir?: "x" | "y" }[];
  /** How many compare cards show beside the gallery tile (four, and the tile only when there is room, when left out). */
  max?: number;
  /** The gallery tile's three photos enlarged from their bottom edge by this factor, so the eyes stay out of view. */
  moreZoom?: number;
}

export interface TxAboutContent {
  tag: string;
  lead: string;
  strong: string;
  sentence: string;
  body: string[];
  diff: string;
  /** One photo beside each part (files under /assets). */
  pics: { src: string; alt: string; tag: string }[];
  checks: string[];
}

export interface TxCentreContent {
  tag: string;
  lead: string;
  strong: string;
  text: string[];
  link: [label: string, href: string];
  foot: string;
  /** The collage: `pos` = [column, columns wide, row, rows tall] on a 12 by 8 grid (wide screens), `fit` the photo's focus,
      `main` the tile that leads on phones, `wide` a tile phones leave out. */
  photos: { src: string; alt: string; pos: [number, number, number, number]; fit: string; main?: boolean; wide?: boolean }[];
}

export interface TxWhyContent {
  alt: string;
  position: string;
  lead: string;
  strong: string;
  items: [figure: string, unit: string, text: string][];
}

/** Content of the Botox page: the shared treatment sections plus its own (film, About tabs, Why choose, reel, guide). */
export interface ProcedurePage extends TxHeroContent {
  crumbs: string[];
  facts: [label: string, value: string][];
  nav: [id: string, label: string][];
  intro: TxIntroContent;
  film: { src: string; poster: string; lead: string; strong: string; text: string; chips: string[] };
  overview: { tag: string; lead: string; strong: string; /** One full-width dark band, the panel without its card. */ dark?: boolean; /** Video cards under the tag, above the heading: the first is the large one. */ videos?: ProcVideo[]; tabs: { label: string; stat: [figure: string, label: string]; text: string[]; link?: [href: string, label: string] }[] };
  choose: { img: string; alt: string; tag: string; lead: string; strong: string; text?: string; cards: [title: string, text: string][] };
  reel: { src: string; poster: string; tag: string; lead: string; strong: string; text: string };
  why: TxWhyContent;
  results: TxResultsContent;
  prices: {
    lead: string;
    strong: string;
    /** Price-list category name (cart lines). */
    category: string;
    /** The option label that is the price of one unit. */
    unitLabel: string;
    groups: { name: string; title: string; blurb: string }[];
  };
  guide: {
    tag: string;
    lead: string;
    strong: string;
    intro: string;
    items: { q: string; a: string[]; list?: string[] }[];
    updated: [iso: string, text: string];
    /** Related treatments: menu label (its link comes from the route table), photo and group. */
    related: { name: string; img: string; kind: string }[];
  };
  faq: { lead: string; strong: string; sub: string };
  faqs: [question: string, answer: string][];
}

/** One video card of a procedure's About section: its cover (a file under /assets), tag, title and length. */
export interface ProcVideo {
  img: string;
  tag: string;
  title: string;
  time: string;
}
