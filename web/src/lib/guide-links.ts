import { FEATURES } from "@/config/features";

/*
 * Where links find the category guides (the pages themselves: config/guides.ts, lib/guide.ts). No content
 * here, so the menu can use it in the browser.
 */

/** The categories that have a guide: the first part of their treatments' addresses too ("/skin/chemical-peels"). None while the guides are switched off. */
export const GUIDE_SLUGS: readonly string[] = FEATURES.categoryGuides ? ["injectables", "skin", "body", "veins", "hair"] : [];

/** The folder of a menu category's pages ("hair-loss" -> "hair"). */
export const categoryFolder = (category: string): string => (category === "hair-loss" ? "hair" : category);

/** The guide of a category by its folder or menu name as a slug ("skin", "hair-loss"); undefined when it has none. */
export function guidePath(category: string): string | undefined {
  const slug = categoryFolder(category);
  return GUIDE_SLUGS.includes(slug) ? `/${slug}` : undefined;
}

/** Treatments with no page of their own: a link to one opens its section of the guide. */
const SECTIONS: Readonly<Record<string, string>> = {
  dysport: "injectables",
  "hand-rejuvenation": "injectables",
  "microneedling-with-prp": "skin",
  "microneedling-with-pdrn": "skin",
  "purifying-acne-relief-facial": "skin",
  "glass-glow-facial": "skin",
  cosmelan: "skin",
  "4d-rejuvalift": "skin",
  "laser-rejuvenation": "skin",
  latisse: "skin",
  "hip-dip-contouring": "body",
};

/** "/skin#cosmelan" for a treatment that only has a section of a guide. */
export function guideSection(slug: string): string | undefined {
  return FEATURES.categoryGuides && SECTIONS[slug] ? `/${SECTIONS[slug]}#${slug}` : undefined;
}
