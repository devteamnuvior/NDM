import type { PriceCategoryView, PriceItemView } from "@/lib/pricing-view";
import type { WooPricingTree } from "@/types/pricing";

/**
 * The Pricing page on phones (user, 2027-01-01; first the draft /pricing-2, 2026-12-31): a category opens as its own view, a photo with its name,
 * offer and "from" price, then the way to choose one of its treatments, then that treatment's options with the add
 * button, in place of the folding list. This file only decides how a category is laid out and which photo it
 * shows; every name and price still comes from WooCommerce's price list. No server code.
 */

/** A small photo of one treatment, the product's own image in WooCommerce. */
export interface ShopThumb {
  src: string;
  srcSet: string;
}

/** The photos of the price list: one large photo per category (by slug) and the treatments that have their own. */
export interface ShopPhotos {
  heroes: Record<string, string>;
  items: Record<number, ShopThumb>;
}

const MENU = "/assets/home/menu/";
/** A plain clinic photo: prescription products and categories with no photo of their own. */
export const NEUTRAL_PHOTO = "/assets/hero/treatment-room.jpg";

/**
 * The site's own photo of a category, found by words in its slug and name, so it also holds for a price list
 * whose names differ a little. The first match wins. Prescription products (Botox, Dysport, Latisse) always get
 * the plain clinic photo.
 */
const HERO_RULES: [RegExp, string][] = [
  [/botox|dysport|latisse|hyperhidrosis/, NEUTRAL_PHOTO],
  [/aptos|thread/, "/assets/aptos/nuv-face-glow.jpg"],
  [/hair-removal|hair removal/, `${MENU}laser-hair-removal.jpg`],
  [/hair-loss|hair loss|prp scalp|hair-rejuvenation/, `${MENU}prp-hair-restoration.jpg`],
  [/vein/, `${MENU}laser-vein-removal.jpg`],
  [/booster|bio-stim|sculptra|radiesse/, `${MENU}skin-boosters.jpg`],
  [/filler/, `${MENU}dermal-fillers.jpg`],
  [/butt|bbl/, `${MENU}non-surgical-bbl.jpg`],
  [/microneedling/, `${MENU}microneedling.jpg`],
  [/acne/, `${MENU}laser-acne-treatment.jpg`],
  [/resurfacing/, `${MENU}laser-skin-resurfacing.jpg`],
  [/photo-rejuv|photo rejuv/, `${MENU}photo-rejuvenation.jpg`],
  [/tightening/, `${MENU}laser-skin-tightening.jpg`],
  [/rejuva|rejuvenation/, `${MENU}laser-rejuvenation.jpg`],
  [/facial/, `${MENU}medical-facials.jpg`],
  [/peel/, `${MENU}chemical-peels.jpg`],
  [/depigment|cosmelan|dermamelan/, `${MENU}cosmelan-dermamelan.jpg`],
  [/coolsculpting|sculpting/, `${MENU}coolsculpting.jpg`],
];

/** WooCommerce's own name of a treatment: the rules below are written for it, whatever name the list shows. */
const nameOf = (it: PriceItemView) => it.source ?? it.name;

const isRx = (words: string) => /botox|dysport|latisse/i.test(words);

/** The photos the category views need, read once on the server from the price list. */
export function shopPhotos(tree: WooPricingTree): ShopPhotos {
  const heroes: Record<string, string> = {};
  const items: Record<number, ShopThumb> = {};
  for (const c of tree.categories) {
    const words = `${c.slug} ${c.name}`.toLowerCase();
    const own = HERO_RULES.find(([re]) => re.test(words))?.[1];
    heroes[c.slug] = own ?? c.products.find((p) => p.image?.src)?.image?.src ?? NEUTRAL_PHOTO;
    for (const p of c.products) if (p.image?.src) items[p.id] = { src: p.image.src, srcSet: p.image.srcSet ?? "" };
  }
  return { heroes, items };
}

const ITEM = "/assets/pricing/item-";
/**
 * The site's own small photo for a treatment that has no product image in WooCommerce, found by words in its name;
 * the first match wins. Square copies of the site's treatment photos (public/assets/pricing/item-*.jpg).
 */
const ITEM_RULES: [RegExp, string][] = [
  [/jawline/, "jawline"],
  [/\bhands?\b/, "hands"],
  [/crepey|\barms?\b/, "arms"],
  [/knee/, "knee"],
  [/collagen/, "collagen"],
  [/hip dip/, "hipdip"],
  [/butt|bbl/, "bbl"],
  [/scalp|hair/, "hair"],
  [/sculptra/, "sculptra"],
  [/radiesse/, "radiesse"],
  [/\blips?\b/, "lips"],
  [/contour|cheek|filler/, "contour"],
  [/booster|hyaluronic/, "booster"],
  [/microneedling|prp|pdrn|exosome/, "microneedling"],
  [/peel|acnelan/, "peel"],
  [/facial/, "facial"],
  [/resurfacing/, "resurfacing"],
  [/photo-rejuv|photo rejuv|ipl/, "ipl"],
  [/tight sculpting/, "tightsculpting"],
  [/coolsculpting|treatment zone/, "coolsculpting"],
];

/**
 * The small round photo of one treatment, so no circle is ever without one (user, 2026-12-31): the product's own
 * image in WooCommerce, else the site's photo its name points to, else its category's large photo.
 */
export function itemPhoto(it: PriceItemView, cat: PriceCategoryView, photos: ShopPhotos): ShopThumb {
  const own = photos.items[it.id];
  if (own) return own;
  const name = nameOf(it).toLowerCase();
  const found = ITEM_RULES.find(([re]) => re.test(name))?.[1];
  return { src: found ? `${ITEM}${found}.jpg` : (photos.heroes[cat.id] ?? NEUTRAL_PHOTO), srcSet: "" };
}

/** A group of a category's treatments: a body area of laser hair removal, or one kind of laser. */
export interface ShopGroup {
  name: string;
  /** A small round photo, when the site has one. */
  photo?: string;
  /** Indexes into the category's treatments. */
  items: number[];
}

export interface ShopPlan {
  /** The question above the groups, when the category has groups. */
  askGroup: string;
  /** The question above the treatments. */
  askItem: string;
  groups: ShopGroup[] | null;
  /** Groups as round photos (laser hair removal) or as a row of text tabs. */
  groupLook: "photos" | "tabs";
  /** Treatments as round photos, as full-width text buttons (fewer than four) or as text tiles in two columns. */
  itemLook: "photos" | "rows" | "tiles";
}

const ZONE = "/assets/pricing/zone-";
/** Laser hair removal by body area; the first rule that matches a treatment's name takes it. */
const HAIR_ZONES: [name: string, photo: string, rule: RegExp][] = [
  ["Face & neck", `${ZONE}face.jpg`, /face|chin|lip|sideburn|eyebrow|neck|ears?\b|nose|cheek|forehead|jaw/i],
  ["Arms", `${ZONE}arms.jpg`, /arms?\b|hands?\b|fingers|^shoulders$/i],
  ["Chest & stomach", `${ZONE}chest.jpg`, /chest|abdomen|stomach|linea|areola|navel/i],
  ["Back", `${ZONE}back.jpg`, /back/i],
  ["Legs & bikini", `${ZONE}legs.jpg`, /./],
];

/** Long lists asked as two short questions: first the kind, then the area or size. */
const TWO_STEP: [category: RegExp, askGroup: string, askItem: string, groups: [string, RegExp][]][] = [
  [/laser-skin-resurfacing|laser skin resurfacing/, "Which laser?", "Which area?", [["Laser resurfacing", /^Laser Skin/i], ["Fractional", /^Fractional/i], ["Micro peel", /^Micro/i], ["Ultra peel", /^Ultra/i]]],
  [/skin-tightening|skin tightening/, "Which type?", "Which area?", [["2D", /^2D/i], ["3D", /^3D/i], ["Smooth Eye", /^Smooth/i]]],
  [/laser-rejuvenation|laser rejuvenation/, "Which type?", "Which area?", [["2D", /^2D/i], ["3D", /^3D/i]]],
  [/coolsculpting/, "Which treatment?", "Which size?", [["CoolSculpting", /cool|regular/i], ["Tight Sculpting", /^Tight/i]]],
];

/** How one category is laid out, worked out from its treatments and the photos they have. */
export function shopPlan(cat: PriceCategoryView, photos: ShopPhotos): ShopPlan {
  const words = `${cat.id} ${cat.name}`.toLowerCase();
  const all = cat.items.map((_, i) => i);

  if (/hair-removal|hair removal/.test(words) && cat.items.length > 8) {
    const left = new Set(all);
    const groups = HAIR_ZONES.map(([name, photo, rule]) => {
      const items = [...left].filter((i) => rule.test(nameOf(cat.items[i]).replace(/^LHR\s*-\s*/i, "")));
      items.forEach((i) => left.delete(i));
      return { name, photo, items };
    }).filter((g) => g.items.length);
    return { askGroup: "Which area?", askItem: "Which part?", groups, groupLook: "photos", itemLook: "tiles" };
  }

  const two = TWO_STEP.find(([re]) => re.test(words));
  if (two) {
    const left = new Set(all);
    const groups = two[3]
      .map(([name, rule]) => {
        const items = [...left].filter((i) => rule.test(nameOf(cat.items[i])));
        items.forEach((i) => left.delete(i));
        return { name, items };
      })
      .filter((g) => g.items.length);
    /* a treatment no rule knows keeps its place under "Other" */
    if (left.size) groups.push({ name: "Other", items: [...left] });
    if (groups.length > 1) return { askGroup: two[1], askItem: two[2], groups, groupLook: "tabs", itemLook: "tiles" };
  }

  const withPhoto = cat.items.filter((it) => photos.items[it.id]).length;
  const itemLook = !isRx(words) && cat.items.length > 1 && withPhoto * 2 >= cat.items.length ? "photos" : cat.items.length < 4 ? "rows" : "tiles";
  return { askGroup: "", askItem: "Which one?", groups: null, groupLook: "tabs", itemLook };
}

/** A treatment's name on a button, without the words its category or group already says. */
export function shortName(it: PriceItemView, cat: PriceCategoryView): string {
  let n = (it.source ?? it.name)
    .replace(/^LHR\s*-\s*/i, "")
    .replace(/^(Fractional\s+)?Laser Skin Resurfacing\s+/i, "")
    .replace(/^(Micro|Ultra) Laser Peel\s+/i, "")
    .replace(/^(Bio-Stimulator|Skin Booster)\s*[–-]\s*/i, "")
    .replace(/^[234]D\s+(Skin\s+)?(Tightening|Rejuvenation|Rejuvalift)\s+/i, "")
    .replace(/^Microneedling with\s+/i, "With ")
    .replace(/^Microneedling\s*-\s*/i, "")
    .replace(/\s*\(Salmon DNA\)/i, "")
    .replace(/^Coolsculpting\s+(?=\S)/i, "")
    .replace(/^Tight Sculpting\s*-\s*/i, "")
    .replace(/^Laser Vein Removal One\s+/i, "")
    .replace(/^PRP Scalp\s*-\s*/i, "PRP scalp, ")
    .replace(/^Arms \(Full\)$/i, "Full arms")
    .replace(/\s+-\s+Face$/i, "");
  /* the category's own name in front ("Photo-Rejuvenation Face", "Laser Acne Full Face") */
  for (const lead of [cat.name, cat.name.replace(/\s+Treatment$/i, "")]) {
    if (n.length > lead.length + 1 && n.toLowerCase().startsWith(`${lead.toLowerCase()} `)) n = n.slice(lead.length + 1);
  }
  n = n.trim();
  return n ? n[0].toUpperCase() + n.slice(1) : it.name;
}

/** The question above a treatment's options, from what the options count. */
export function askOptions(it: PriceItemView): string {
  const labels = it.options.map((o) => o.label).join(" | ");
  if (it.options.length < 2) return "Price";
  if (/\bunits?\b/i.test(labels)) return "How many units?";
  if (/syringe/i.test(labels)) return "How many syringes?";
  if (/\bvials?\b/i.test(labels)) return "How many vials?";
  if (/\bzones?\b/i.test(labels)) return "How many zones?";
  if (/session|package/i.test(labels)) return "How many sessions?";
  return "Choose an option";
}
