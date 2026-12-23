#!/usr/bin/env node
/* Writes src/config/aptos.ts (the `APTOS` object) from the prototype's src/aptos-ui.jsx, word for word, and
   src/components/treatment/maple-leaf.ts from src/treatment-ui.jsx. The rest of aptos.ts (address, price entry,
   built-in copy) is kept as it is. A price inside the copy becomes the token {{price}}.
     node scripts/gen-aptos-config.mjs        (run in web/) */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const src = readFileSync(root + "src/aptos-ui.jsx", "utf8");
const a = src.indexOf("const APT_CASES");
const b = src.indexOf("\n};\n", src.indexOf("const APT = {")) + 3;
const APT = new Function("NDM", "slug", "priceRows", "BA_ALL", src.slice(a, b) + "\nreturn APT;")("https://newdermamedlaserclinic.com", (x) => x, () => [], "");
/* a file of the prototype is served from the site's root */
const f = (p) => (!p || /^https?:/.test(p) ? p : "/" + p);
const ph = (o) => o && { ...o, src: f(o.src) };
const p = APT;
const page = {
  crumbs: ["Procedures", "Aptos Thread Lift"],
  title: p.title,
  sub: p.sub,
  hero: { desktop: p.hero.d, mobile: p.hero.m, position: p.hero.pos },
  facts: p.facts,
  nav: p.nav,
  intro: { tag: p.intro.tag, lead: p.intro.lead, strong: p.intro.strong, ring: p.intro.ring, text: p.intro.text, note: p.intro.note, mid: p.intro.mid, img: p.intro.img, alt: p.intro.alt, position: p.intro.pos, points: p.intro.points },
  about: { ...p.about, pics: p.about.pics.map(ph) },
  areas: { ...p.areas, photos: p.areas.photos.map(ph) },
  centre: { ...p.centre, photos: p.centre.photos.map(ph) },
  steps: { ...p.steps, photo: ph(p.steps.photo) },
  safety: { tag: p.safety.tag, lead: p.safety.lead, strong: p.safety.strong, photo: ph(p.safety.photo), licence: p.safety.licence, product: { ...p.safety.product, img: f(p.safety.product.img), sphere: f(p.safety.product.sphere) }, text: p.safety.text, safeguards: p.safety.safeguards },
  duration: { ...p.duration, logo: f(p.duration.logo), sphere: f(p.duration.sphere) },
  fit: { tag: p.fit.tag, lead: p.fit.lead, strong: p.fit.strong, text: p.fit.text, yes: p.fit.yes, no: p.fit.no, img: p.fit.img, alt: p.fit.alt, position: p.fit.pos },
  versus: p.versus,
  threads: p.threads,
  expect: p.expect,
  results: {
    lead: p.results.lead,
    strong: p.results.strong,
    text: p.results.text,
    max: p.results.max,
    moreZoom: p.results.moreZoom,
    cases: p.results.cases.map((c) => (c.img ? { ...c, img: f(c.img) } : { ...c, before: f(c.before), after: f(c.after) })),
  },
  care: { ...p.care, photos: p.care.photos.map(ph) },
  effects: p.effects,
  pair: { ...p.pair, links: p.pair.links.map(([name, menu, tag, img, line]) => ({ name, menu, tag, img: f(img), line })) },
  prices: { lead: p.prices.lead, strong: p.prices.strong, intro: p.prices.intro, title: p.prices.title, name: p.prices.name, category: p.prices.cat, blurb: p.prices.blurb },
  sessions: p.sessions,
  why: { alt: p.why.alt, position: p.why.pos, lead: p.why.lead, strong: p.why.strong, items: p.why.items },
  faqs: p.faqs.map(([q, answer]) => [q, answer.replace(/\$2,?500/, "{{price}}")]),
};

const out = root + "web/src/config/aptos.ts";
const old = readFileSync(out, "utf8");
const head = `import type { TreatmentPage } from "@/types/treatment";

/**
 * Aptos Thread Lift page content, generated from the prototype's src/aptos-ui.jsx by scripts/gen-aptos-config.mjs:
 * do not edit the object by hand. In Canada, Visage Excellence is licensed for the midface, so the page only talks
 * about the midface. Qualified language throughout. The price rows come from the price list (see the page), not
 * from here.
 */
export const APTOS: TreatmentPage = ${JSON.stringify(page, null, 2)};
`;
writeFileSync(out, head + old.slice(old.indexOf("\n/** The price-list entry this page sells")));

const leaf = /const TX_LEAF = '([^']+)'/.exec(readFileSync(root + "src/treatment-ui.jsx", "utf8"))[1];
writeFileSync(root + "web/src/components/treatment/maple-leaf.ts", `/** The maple leaf of the Canadian flag (drawn as on nuvior.com/aptos), for the licence card. viewBox "-1900 -2050 3800 4120". */\nexport const TX_LEAF =\n  "${leaf}";\n`);
console.log("aptos.ts written:", page.faqs.length, "questions,", page.results.cases.length, "cases");
