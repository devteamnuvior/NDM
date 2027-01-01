import "server-only";
import { PRICE_NAMES } from "@/config/price-names";
import { shopPhotos, shopPlan } from "@/lib/price-shop";
import { buildPricingView, type PriceCategoryView, type PriceItemView } from "@/lib/pricing-view";
import { pagePath } from "@/lib/routes";
import { withShownNames } from "@/lib/shown-names";
import { getPricingTree, getPromotions } from "@/lib/wordpress";

/*
 * The Promotion page's cards (user, 2027-01-01): every treatment of the price list, in clear groups, four to a row.
 * Treatments that are the same one on another area ("Micro Laser Peel", face to large area) share one card that names the
 * areas. Names, prices, offers and the gift are the Pricing page's own; nothing is typed here but the groups and photos.
 * A card's photo is the treatment's own product image in WooCommerce when it has one (user, 2027-01-01), so a photo is
 * changed there; the photos below stand in for treatments without one. Prescription products keep the plain clinic photo.
 */

export interface PromoCard {
  id: string;
  name: string;
  /** The price list's category, on the card's tag. */
  category: string;
  /** The areas a shared card covers, or the treatment's own short line. */
  text: string;
  photo: string;
  /** The sizes WordPress holds of a photo that is the treatment's product image; empty for one of the site's own photos. */
  photoSet: string;
  /** Lowest price, its unit and the regular price it is cut from (0 without one). */
  from: number;
  unit: string;
  was: number;
  offer: string;
  badge: string[];
  coded: boolean;
  gift: boolean;
  href: string;
}
export interface PromoSection {
  id: string;
  name: string;
  cards: PromoCard[];
}

/** The groups of the page and the categories in each, found by words in their slug; anything new joins the last one. */
const SECTIONS: [id: string, name: string, rule: RegExp][] = [
  ["injectables", "Injectables", /aptos|thread|botox|filler|booster|butt-lift/],
  ["hair", "Hair", /hair|latisse/],
  ["skin", "Skin", /microneedling|acne|resurfacing|photo-rejuv|rejuvalift|skin-tightening|laser-rejuvenation|facial|peel|depigment/],
  ["body", "Body & Veins", /./],
];

const MENU = "/assets/home/menu/";
const CLINIC = "/assets/home/v3/";
/** A large photo by words in the card's and the category's name; the first match wins. Prescription products keep the plain clinic photo. */
const PHOTOS: [RegExp, string][] = [
  [/botox|dysport|hyperhidrosis|latisse/, "/assets/hero/treatment-room.jpg"],
  [/aptos|thread/, "/assets/aptos/nuv-face-glow.jpg"],
  [/hair removal.*(face|neck)/, `${CLINIC}skinx-720.webp`],
  [/hair removal.*arms/, `${CLINIC}p6-720.webp`],
  [/hair removal.*chest/, `${MENU}coolsculpting.jpg`],
  [/hair removal.*back/, "/assets/pricing/zone-back.jpg"],
  [/hair removal/, `${MENU}laser-hair-removal.jpg`],
  [/prp scalp/, `${MENU}prp-hair-restoration.jpg`],
  [/hair/, `${MENU}laser-hair-rejuvenation.jpg`],
  [/lip /, `${MENU}lip-fillers.jpg`],
  [/precision/, `${CLINIC}jawline-720.webp`],
  [/contour areas/, `${MENU}dermal-fillers.jpg`],
  [/hand/, "/assets/pricing/hands-large.webp"],
  [/radiesse/, `${MENU}radiesse.jpg`],
  [/sculptra/, `${MENU}sculptra.jpg`],
  [/hip dip/, `${CLINIC}bbl-720.webp`],
  [/butt/, `${MENU}non-surgical-bbl.jpg`],
  [/booster/, `${MENU}skin-boosters.jpg`],
  [/prp \+ exosome/, `${CLINIC}collagen-720.webp`],
  [/pdrn/, `${CLINIC}booster-720.webp`],
  [/exosome/, `${CLINIC}sface-720.webp`],
  [/prp/, `${CLINIC}sculptra-720.webp`],
  [/microneedling \(neck/, `${CLINIC}jawline-720.webp`],
  [/microneedling/, `${MENU}microneedling.jpg`],
  [/acne treatment|laser acne/, `${MENU}laser-acne-treatment.jpg`],
  [/fractional/, `${CLINIC}resurf-720.webp`],
  [/ultra/, `${MENU}photo-rejuvenation.jpg`],
  [/micro laser/, `${MENU}laser-rejuvenation.jpg`],
  [/resurfacing/, `${MENU}laser-skin-resurfacing.jpg`],
  [/photo-rejuv/, `${CLINIC}ipl-720.webp`],
  [/rejuvalift/, `${MENU}laser-rejuvenation.jpg`],
  [/smooth eye/, `${MENU}under-eye-filler.jpg`],
  [/3d.*tightening/, `${CLINIC}mirror-720.webp`],
  [/tightening.*skin|skin tightening/, `${MENU}laser-skin-tightening.jpg`],
  [/3d/, `${MENU}photo-rejuvenation.jpg`],
  [/rejuvenation/, `${MENU}laser-rejuvenation.jpg`],
  [/acne relief/, `${CLINIC}facial-720.webp`],
  [/age element/, "/assets/treatments/age-element-facial.jpg"],
  [/facial/, `${MENU}medical-facials.jpg`],
  [/light peel/, `${MENU}chemical-peels.jpg`],
  [/medium peel/, `${CLINIC}peel-720.webp`],
  [/peel|acnelan/, `${CLINIC}facial-720.webp`],
  [/melan/, `${MENU}cosmelan-dermamelan.jpg`],
  [/tight sculpting \(/, `${MENU}tightsculpting.jpg`],
  [/coolsculpting/, `${MENU}coolsculpting.jpg`],
  [/vein/, `${MENU}laser-vein-removal.jpg`],
  [/toenail/, `${MENU}venaseal.jpg`],
];

/** One card before its words: the treatments it stands for and, for a shared card, its name. */
interface Part {
  items: PriceItemView[];
  name: string;
  areas: string[];
}

const AREA = /\s*[-–(]?\s*\(?((?:One )?(?:Full Face|Face & Neck|Face|Upper Back|Extra Small|Small|Medium|Large)(?: Area)?)\)?$/i;

/** A category's cards: laser hair removal by body area, treatments that differ only by area on one card, the rest one each. */
function parts(c: PriceCategoryView, groups: ReturnType<typeof shopPlan>["groups"]): Part[] {
  if (/hair-removal/.test(c.id) && groups) return groups.map((g) => ({ items: g.items.map((i) => c.items[i]), name: `${c.name}, ${g.name}`, areas: g.items.map((i) => c.items[i].name) }));
  const out: Part[] = [];
  for (const it of c.items) {
    const area = AREA.exec(it.name)?.[1];
    const base = area ? it.name.replace(AREA, "") : it.name;
    /* microneedling names its area on every treatment ("Microneedling with PRP (Face)"): those stay one card each */
    const same = area && !/microneedling/.test(c.id) ? out.find((p) => p.name === base && p.areas.length) : undefined;
    if (same) {
      same.items.push(it);
      same.areas.push(area!);
    } else out.push(area && !/microneedling/.test(c.id) ? { items: [it], name: base, areas: [area] } : { items: [it], name: it.name, areas: [] });
  }
  /* an area with one price only keeps its full name */
  return out.map((p) => (p.items.length === 1 && p.areas.length ? { ...p, name: p.items[0].name, areas: [] } : p));
}

const listed = (words: string[]) => (words.length > 6 ? `${words.slice(0, 5).join(", ")} and ${words.length - 5} more` : words.join(", "));

/** Every treatment on the public price list as cards, by group. Throws a WordPressError when WooCommerce cannot be reached. */
export async function getPromoSections(): Promise<PromoSection[]> {
  const [promotions, tree] = await Promise.all([getPromotions(), getPricingTree()]);
  const { categories } = withShownNames(buildPricingView(tree, PRICE_NAMES));
  const photos = shopPhotos(tree);
  const texts = new Map(promotions.filter((p) => p.scope === "product").map((p) => [p.productId, p.text]));
  const sections: PromoSection[] = SECTIONS.map(([id, name]) => ({ id, name, cards: [] }));
  const seen = new Set<number>();

  for (const c of categories) {
    const section = sections[SECTIONS.findIndex(([, , rule]) => rule.test(c.id))];
    for (const p of parts(c, shopPlan(c, photos).groups)) {
      const items = p.items.filter((it) => !seen.has(it.id)); /* a treatment in two categories: one card */
      if (!items.length) continue;
      items.forEach((it) => seen.add(it.id));
      const low = items.reduce((a, b) => (b.from < a.from ? b : a));
      /* the offer of the shared card: the one the category's heading would lead with */
      const lead = items.find((it) => it.badge.length === 2) ?? [...items].sort((a, b) => parseInt(b.badge[0] ?? "0") - parseInt(a.badge[0] ?? "0"))[0];
      const words = `${p.name} ${c.name}`.toLowerCase();
      const rx = /botox|dysport|hyperhidrosis|latisse/.test(words);
      /* the treatment's own photo in WooCommerce; a card of several treatments takes the first that has one */
      const own = rx ? undefined : items.map((it) => photos.items[it.id]).find(Boolean);
      section.cards.push({
        id: `${c.id}-${items[0].id}`,
        name: p.name.replace(/^Laser Hair Removal, /, ""),
        category: c.name,
        text: p.areas.length ? listed(p.areas) : rx ? "" : items[0].note || texts.get(items[0].id) || "",
        photo: own?.src ?? PHOTOS.find(([re]) => re.test(words))?.[1] ?? photos.heroes[c.id],
        photoSet: own?.srcSet ?? "",
        from: low.from,
        unit: low.fromUnit,
        was: low.fromSource?.was ?? 0,
        offer: lead.offer,
        badge: lead.badge,
        coded: lead.coded,
        gift: items.some((it) => it.options.some((o) => o.gift)),
        href: `${pagePath("pricing")}#pg-${c.id}-h`,
      });
    }
  }
  return sections.filter((s) => s.cards.length);
}
