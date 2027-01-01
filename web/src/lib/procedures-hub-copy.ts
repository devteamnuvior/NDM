import type { WPConcernImage } from "@/types/concern";
import type { HubArea, HubCopy, HubPhoto, WPProceduresHubPage } from "@/types/procedures-hub";

/* The treatments hub's words as its sections read them, from what WordPress serves. No server code and no
   imports but types, so it can be checked on its own (scripts/check-procedures-hub.mjs). */

const AREAS = ["face", "skin", "body", "hair", "veins"] as const satisfies readonly HubArea[];

/** Ids the page's own sections use: a group may not take one. */
const SECTION_IDS = new Set(["main", "treatments", "concerns", "compare", "technology", "your-visit", "clinics", "faq", "more"]);

const slugify = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** A page named in a field, as its slug: "Botox", "/injectables/botox" and "botox " all mean "botox". */
const slugOf = (typed: string) =>
  slugify(
    typed
      .split(/[?#]/)[0]
      .split("/")
      .filter((part) => part.trim())
      .pop() ?? "",
  );

const photo = (image: WPConcernImage | null): HubPhoto | null => (image?.src ? { src: image.src, alt: image.alt } : null);

/**
 * The WordPress page as the sections read it (`d` is the built-in copy). A single field left empty shows
 * the built-in words; a list is shown as it was typed (an empty list leaves its part of the page out).
 * Rows without what makes them a row (a group without a title, a treatment without a page) are left out.
 */
export function hubCopyFromWordPress(wp: WPProceduresHubPage, d: HubCopy): HubCopy {
  const c = wp.content;

  const taken = new Set<string>();
  const groupId = (anchor: string, title: string) => {
    let id = slugify(anchor) || slugify(title) || "group";
    if (SECTION_IDS.has(id)) id = `group-${id}`;
    const base = id;
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);
    return id;
  };

  return {
    title: c.seo_title || d.title,
    description: c.seo_description || d.description,
    header: {
      tag: c.header_tag || d.header.tag,
      lead: c.heading_1 || d.header.lead,
      strong: c.heading_2 || d.header.strong,
      text: c.intro || d.header.text,
      button: c.header_button || d.header.button,
      proof: c.proof.filter((p) => p.label),
      photo: photo(c.hero_image),
      stats: { treatments: c.stat_treatments || d.header.stats.treatments, concerns: c.stat_concerns || d.header.stats.concerns, clinics: c.stat_clinics || d.header.stats.clinics },
    },
    find: { tag: c.find_tag || d.find.tag, lead: c.find_lead || d.find.lead, strong: c.find_strong || d.find.strong, placeholder: c.find_placeholder || d.find.placeholder },
    groups: c.groups
      .filter((g) => g.title)
      .map((g) => ({
        id: groupId(g.anchor, g.title),
        title: g.title,
        intro: g.intro,
        items: g.items
          .map((i) => ({ slug: slugOf(i.slug), text: i.text, areas: AREAS.filter((a) => i[`area_${a}`]), concerns: i.concerns, ...(i.image?.src ? { img: i.image.src } : {}) }))
          .filter((i) => i.slug),
      })),
    more: {
      title: c.more_title || d.more.title,
      intro: c.more_intro || d.more.intro,
      text: c.more_text || d.more.text,
      items: (c.more_items ?? []).map((i) => ({ slug: slugOf(i.slug), text: i.text, ...(i.image?.src ? { img: i.image.src } : {}) })).filter((i) => i.slug),
    },
    skip: c.skip.map(slugOf).filter(Boolean),
    concerns: {
      tag: c.concerns_tag || d.concerns.tag,
      lead: c.concerns_lead || d.concerns.lead,
      strong: c.concerns_strong || d.concerns.strong,
      text: c.concerns_text || d.concerns.text,
      link: c.concerns_link || d.concerns.link,
      groups: c.concern_groups.filter((g) => g.title).map((g) => ({ title: g.title, slugs: g.slugs.map(slugOf).filter(Boolean) })),
    },
    compare: {
      tag: c.compare_tag || d.compare.tag,
      lead: c.compare_lead || d.compare.lead,
      strong: c.compare_strong || d.compare.strong,
      items: c.comparisons
        .map((x) => {
          /* a column is a named treatment; each row keeps the values of the named columns only */
          const cols = [x.col_1, x.col_2, x.col_3].map(slugOf);
          const named = cols.flatMap((slug, i) => (slug ? [i] : []));
          return {
            title: x.title,
            question: x.question,
            cols: named.map((i) => cols[i]),
            rows: x.rows.filter((r) => r.label).map((r) => ({ label: r.label, values: named.map((i) => [r.value_1, r.value_2, r.value_3][i]) })),
          };
        })
        .filter((x) => x.title && x.cols.length >= 2 && x.rows.length),
    },
    tech: {
      tag: c.tech_tag || d.tech.tag,
      lead: c.tech_lead || d.tech.lead,
      strong: c.tech_strong || d.tech.strong,
      text: c.tech_text || d.tech.text,
      items: c.tech.filter((t) => t.name).map((t) => ({ name: t.name, what: t.what, slugs: t.slugs.map(slugOf).filter(Boolean) })),
    },
    visit: {
      tag: c.visit_tag || d.visit.tag,
      lead: c.visit_lead || d.visit.lead,
      strong: c.visit_strong || d.visit.strong,
      photo: photo(c.visit_image),
      steps: c.steps.filter((s) => s.title),
      trust: c.trust.filter((t) => t.title && t.link).map((t) => ({ title: t.title, text: t.text, href: t.link, cta: t.cta })),
    },
    clinics: { tag: c.clinics_tag || d.clinics.tag, lead: c.clinics_lead || d.clinics.lead, strong: c.clinics_strong || d.clinics.strong },
    faq: {
      tag: c.faq_tag || d.faq.tag,
      lead: c.faq_lead || d.faq.lead,
      strong: c.faq_strong || d.faq.strong,
      intro: c.faq_intro || d.faq.intro,
      items: c.faqs.flatMap((f): [string, string][] => (f.q && f.a ? [[f.q, f.a]] : [])),
    },
    book: { tag: c.book_tag || d.book.tag, lead: c.book_lead || d.book.lead, strong: c.book_strong || d.book.strong, text: c.book_text || d.book.text, photo: photo(c.book_image) },
  };
}

/**
 * A sentence with the number of treatments in it: `{{count}}` becomes the number. While the number is
 * not known (WordPress unreachable) the token is dropped and the sentence starts with a capital again.
 */
export function withCount(text: string, count: number): string {
  if (count) return text.replace(/\{\{\s*count\s*\}\}/g, String(count));
  const bare = text.replace(/\{\{\s*count\s*\}\}\s*/g, "").trim();
  return bare.charAt(0).toUpperCase() + bare.slice(1);
}
