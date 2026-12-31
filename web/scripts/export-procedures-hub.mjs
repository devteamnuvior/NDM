#!/usr/bin/env node
/* Prints the site's built-in treatments hub (HUB_COPY, src/config/procedures-hub.json) for WordPress: a
   standard page with the template "Procedures page" and the fields of its edit screen.

   No photo is exported: every photo field stays empty in WordPress, which shows the site's own photos
   (the header, visit and closing photos, and for a card the home page's card photo, the site's own, or
   the treatment page's header photo).

   Left out on purpose, because the site fills them in: treatment and concern names and addresses (read
   from their own pages), the two clinics, the booking buttons and the bar of sections.

   One-time import (the page is created only when it does not exist yet; --draft creates it unpublished):
     node scripts/export-procedures-hub.mjs | (cd ../cms && docker compose run --rm -T cli wp ndm procedures-hub-import) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const p = JSON.parse(readFileSync(fileURLToPath(new URL("../src/config/procedures-hub.json", import.meta.url)), "utf8"));

const content = {
  header_tag: p.header.tag,
  heading_1: p.header.lead,
  heading_2: p.header.strong,
  intro: p.header.text,
  header_button: p.header.button,
  proof: p.header.proof,
  stat_treatments: p.header.stats.treatments,
  stat_concerns: p.header.stats.concerns,
  stat_clinics: p.header.stats.clinics,
  seo_title: p.title,
  seo_description: p.description,
  find_tag: p.find.tag,
  find_lead: p.find.lead,
  find_strong: p.find.strong,
  find_placeholder: p.find.placeholder,
  groups: p.groups.map((g) => ({
    title: g.title,
    anchor: g.id,
    intro: g.intro,
    items: g.items.map((i) => ({
      slug: i.slug,
      text: i.text,
      ...Object.fromEntries(i.areas.map((a) => [`area_${a}`, true])),
      concerns: i.concerns,
    })),
  })),
  more_title: p.more.title,
  more_intro: p.more.intro,
  more_text: p.more.text,
  more_items: (p.more.items ?? []).map((i) => ({ slug: i.slug, text: i.text })),
  skip: p.skip,
  concerns_tag: p.concerns.tag,
  concerns_lead: p.concerns.lead,
  concerns_strong: p.concerns.strong,
  concerns_text: p.concerns.text,
  concerns_link: p.concerns.link,
  concern_groups: p.concerns.groups,
  compare_tag: p.compare.tag,
  compare_lead: p.compare.lead,
  compare_strong: p.compare.strong,
  comparisons: p.compare.items.map((c) => ({
    title: c.title,
    question: c.question,
    col_1: c.cols[0] ?? "",
    col_2: c.cols[1] ?? "",
    col_3: c.cols[2] ?? "",
    rows: c.rows.map((r) => ({ label: r.label, value_1: r.values[0] ?? "", value_2: r.values[1] ?? "", value_3: r.values[2] ?? "" })),
  })),
  tech_tag: p.tech.tag,
  tech_lead: p.tech.lead,
  tech_strong: p.tech.strong,
  tech_text: p.tech.text,
  tech: p.tech.items,
  visit_tag: p.visit.tag,
  visit_lead: p.visit.lead,
  visit_strong: p.visit.strong,
  steps: p.visit.steps,
  trust: p.visit.trust.map((t) => ({ title: t.title, text: t.text, link: t.href, cta: t.cta })),
  clinics_tag: p.clinics.tag,
  clinics_lead: p.clinics.lead,
  clinics_strong: p.clinics.strong,
  faq_tag: p.faq.tag,
  faq_lead: p.faq.lead,
  faq_strong: p.faq.strong,
  faq_intro: p.faq.intro,
  faqs: p.faq.items.map(([q, a]) => ({ q, a })),
  book_tag: p.book.tag,
  book_lead: p.book.lead,
  book_strong: p.book.strong,
  book_text: p.book.text,
};

process.stdout.write(JSON.stringify({ title: "Procedures", content }, null, 1));
