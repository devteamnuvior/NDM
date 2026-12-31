import type { WPConcernImage } from "@/types/concern";

export type HubArea = "face" | "skin" | "body" | "hair" | "veins";

/** The icon beside a point under the header's buttons, by its name in WordPress. */
export type HubIcon = "Doctor" | "Award" | "Map pin" | "Sparkle";

/** A photo chosen in WordPress; null means the site's own photo for that place. */
export interface HubPhoto {
  src: string;
  alt: string;
}

/** One treatment of a group: the page it stands for (by slug) and what its card adds. */
export interface HubTreatment {
  /** The WordPress slug of the procedure ("aptos-thread-lift" is the Aptos page, not a procedure post). */
  slug: string;
  /** One line, under 120 characters, in the clinic's measured voice. */
  text: string;
  areas: HubArea[];
  /** Concerns it is often considered for: shown as small tags and matched by the search box. */
  concerns: string[];
  /** A photo chosen for this card in WordPress; without one, the home page's card photo, the built-in one, then the page's own header photo. */
  img?: string;
}

export interface HubGroup {
  /** The group's anchor on the page (#injectables) and the name of its category guide. */
  id: string;
  title: string;
  /** One sentence beside the group title. */
  intro: string;
  items: HubTreatment[];
}

/**
 * The words, lists and photos of the /procedures hub, as its sections read them: the WordPress page with
 * the template "Procedures page", or the built-in copy (`HUB_COPY`). Treatments and concerns are named
 * by slug; their names and addresses are read from their own pages.
 */
export interface HubCopy {
  /** The page title and description for search engines. */
  title: string;
  description: string;
  header: {
    tag: string;
    lead: string;
    strong: string;
    /** `{{count}}` is the number of treatments on the page. */
    text: string;
    /** The second button, which scrolls to the treatments. */
    button: string;
    proof: { label: string; icon: HubIcon }[];
    photo: HubPhoto | null;
    stats: { treatments: string; concerns: string; clinics: string };
  };
  /** The search card above the treatments. `{{count}}` in `lead` is the number of treatments. */
  find: { tag: string; lead: string; strong: string; placeholder: string };
  groups: HubGroup[];
  /** The group of published treatment pages no group names, and the text on its cards. */
  more: { title: string; intro: string; text: string; items: { slug: string; text: string; img?: string }[] };
  /** Treatment pages never shown (parent pages that hold no content of their own). */
  skip: string[];
  concerns: {
    tag: string;
    lead: string;
    strong: string;
    text: string;
    link: string;
    groups: { title: string; slugs: string[] }[];
  };
  compare: {
    tag: string;
    lead: string;
    strong: string;
    items: {
      title: string;
      question: string;
      cols: string[];
      rows: { label: string; values: string[] }[];
    }[];
  };
  tech: {
    tag: string;
    lead: string;
    strong: string;
    text: string;
    items: { name: string; what: string; slugs: string[] }[];
  };
  visit: {
    tag: string;
    lead: string;
    strong: string;
    photo: HubPhoto | null;
    steps: { title: string; text: string }[];
    trust: { title: string; text: string; href: string; cta: string }[];
  };
  clinics: { tag: string; lead: string; strong: string };
  faq: {
    tag: string;
    lead: string;
    strong: string;
    intro: string;
    items: [question: string, answer: string][];
  };
  book: {
    tag: string;
    lead: string;
    strong: string;
    text: string;
    photo: HubPhoto | null;
  };
}

/**
 * The Procedures page as WordPress serves it (`ndm/v1/procedures-page`, see
 * cms/wp-content/mu-plugins/ndm-headless/includes/procedures-hub.php): the standard WordPress page with
 * the template "Procedures page" (or the slug "procedures"), with the fields of its edit screen.
 */
export interface WPProceduresHubPage {
  id: number;
  /** The page's slug in WordPress; the address on the site is always /procedures. */
  slug: string;
  /** The page's name in the admin only. */
  title: string;
  modified: string;
  /** False for a page whose boxes were never filled in. */
  filled: boolean;
  content: {
    header_tag: string;
    heading_1: string;
    heading_2: string;
    intro: string;
    header_button: string;
    proof: { label: string; icon: HubIcon }[];
    hero_image: WPConcernImage | null;
    stat_treatments: string;
    stat_concerns: string;
    stat_clinics: string;
    seo_title: string;
    seo_description: string;
    find_tag: string;
    find_lead: string;
    find_strong: string;
    find_placeholder: string;
    groups: {
      title: string;
      anchor: string;
      intro: string;
      items: {
        slug: string;
        text: string;
        area_face: boolean;
        area_skin: boolean;
        area_body: boolean;
        area_hair: boolean;
        area_veins: boolean;
        concerns: string[];
        image: WPConcernImage | null;
      }[];
    }[];
    more_title: string;
    more_intro: string;
    more_text: string;
    /** A photo and text for single cards of that group, by treatment page. Missing from a WordPress whose plugin is older. */
    more_items?: { slug: string; image: WPConcernImage | null; text: string }[];
    skip: string[];
    concerns_tag: string;
    concerns_lead: string;
    concerns_strong: string;
    concerns_text: string;
    concerns_link: string;
    concern_groups: { title: string; slugs: string[] }[];
    compare_tag: string;
    compare_lead: string;
    compare_strong: string;
    comparisons: {
      title: string;
      question: string;
      col_1: string;
      col_2: string;
      col_3: string;
      rows: {
        label: string;
        value_1: string;
        value_2: string;
        value_3: string;
      }[];
    }[];
    tech_tag: string;
    tech_lead: string;
    tech_strong: string;
    tech_text: string;
    tech: { name: string; what: string; slugs: string[] }[];
    visit_tag: string;
    visit_lead: string;
    visit_strong: string;
    visit_image: WPConcernImage | null;
    steps: { title: string; text: string }[];
    trust: { title: string; text: string; link: string; cta: string }[];
    clinics_tag: string;
    clinics_lead: string;
    clinics_strong: string;
    faq_tag: string;
    faq_lead: string;
    faq_strong: string;
    faq_intro: string;
    faqs: { q: string; a: string }[];
    book_tag: string;
    book_lead: string;
    book_strong: string;
    book_text: string;
    book_image: WPConcernImage | null;
  };
}
