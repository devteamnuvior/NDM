import type { HubArea, HubCopy } from "@/types/procedures-hub";
import copy from "./procedures-hub.json";

/**
 * The treatments hub at /procedures (user, 2026-11-18).
 *
 * The page's words, groups, comparisons and questions are edited in WordPress (the page with the template
 * "Procedures page", see `@/lib/procedures-hub`; user, 2026-12-31). `HUB_COPY` (procedures-hub.json) is the
 * built-in copy: what the page shows when WordPress cannot be reached, has no such page or the page is
 * not published, what a single empty field falls back to, and the source of the one-time import
 * (scripts/export-procedures-hub.mjs).
 *
 * Which treatments exist, their names and their addresses always come from their own WordPress pages
 * (`getProcedureList`); the hub only adds what a card needs: the group it sits in, a one-line description,
 * the areas and concerns used by the finder, and a photo when one is chosen. A procedure WordPress holds
 * that no group names still shows, under "More treatments"; one a group names that WordPress no longer
 * holds is left out. Parent pages with no content of their own are skipped (`skip`).
 *
 * Wording rules (Health Canada, the clinic's compliance notes): qualified language ("may", "can"), no
 * guaranteed results, and no consumer benefit next to the name of a prescription drug (Botox®, Dysport®,
 * Belkyra® / Kybella®): those cards describe what the treatment is and send people to a consultation.
 */
export const HUB_COPY = copy as unknown as HubCopy;

export const HUB_AREAS: [id: HubArea, label: string][] = [
  ["face", "Face"],
  ["skin", "Skin"],
  ["body", "Body"],
  ["hair", "Hair"],
  ["veins", "Legs & veins"],
];

const M = "/assets/home/menu/";

/**
 * The site's own card photo of a treatment, by slug: used when no photo is chosen for the card in
 * WordPress and the home page has no card for the treatment. Without one, the page's own header photo.
 */
export const HUB_PHOTOS: Readonly<Record<string, string>> = {
  dysport: "/assets/hero/treatment-room.jpg",
  "dermal-fillers": `${M}dermal-fillers.jpg`,
  "lip-augmentation": `${M}lip-fillers.jpg`,
  "tear-trough-correction": `${M}under-eye-filler.jpg`,
  "mesotherapy-skin-boosters": `${M}skin-boosters.jpg`,
  sculptra: `${M}sculptra.jpg`,
  radiesse: `${M}radiesse.jpg`,
  "laser-skin-resurfacing": `${M}laser-skin-resurfacing.jpg`,
  "photo-rejuvenation": `${M}photo-rejuvenation.jpg`,
  "skin-tightening": `${M}laser-skin-tightening.jpg`,
  "laser-hair-removal": `${M}laser-hair-removal.jpg`,
  "visia-skin-analysis": `${M}visia-skin-analysis.jpg`,
  microneedling: `${M}microneedling.jpg`,
  "chemical-peels": `${M}chemical-peels.jpg`,
  dermamelan: `${M}cosmelan-dermamelan.jpg`,
  "age-element-facial": `${M}medical-facials.jpg`,
  "acne-treatments": `${M}laser-acne-treatment.jpg`,
  coolsculpting: `${M}coolsculpting.jpg`,
  tightsculpting: `${M}tightsculpting.jpg`,
  "non-surgical-bbl": `${M}non-surgical-bbl.jpg`,
  "hair-loss-treatments": `${M}prp-hair-restoration.jpg`,
  "laser-hair-rejuvenation": `${M}laser-hair-rejuvenation.jpg`,
  "spider-vein-removal": `${M}laser-vein-removal.jpg`,
  sclerotherapy: `${M}sclerotherapy.jpg`,
  venaseal: `${M}venaseal.jpg`,
};
