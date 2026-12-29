import "server-only";
import { unstable_rethrow } from "next/navigation";
import { comboDir, isDesignedPhoto, type BeforeAfterCase } from "@/config/before-after";
import { GUIDES } from "@/config/guides";
import { getGallery, type GalleryCase } from "@/lib/gallery";
import { optimized } from "@/lib/optimized-image";
import { getPostLists } from "@/lib/site-links";
import { fromText, getSitePrices, type SitePrices } from "@/lib/site-prices";
import type { GuideContent, GuideTreatment, GuideView } from "@/types/guide";

/** Treatments whose own page has another slug than their section here. */
const PAGE_SLUGS: Readonly<Record<string, string>> = {
  "belkyra-kybella-double-chin": "belkyra-kybella",
};

const plain = (s: string) => s.toLowerCase().replace(/[®™]/g, "").replace(/[\s–-]+/g, " ").trim();

/**
 * The "from" price of a treatment, the one the Pricing page shows for the same products. Empty when the
 * price list has no such product: the price book would answer with the whole category's lowest price then.
 */
function fromPrice(prices: SitePrices | null, price: GuideTreatment["price"]): string {
  if (!prices || !price) return "";
  if (price.item) {
    const names = [price.item].flat().map(plain);
    const items = prices.categories.find((c) => c.id === price.category)?.items ?? [];
    if (!items.some((it) => names.some((n) => plain(it.name).includes(n)))) return "";
  }
  return fromText(prices.book.lowestPrice(price.category, price.item));
}

/** The gallery's cases; none when WordPress cannot give them (an error out of a cached read has lost its class, so `settle` would throw it on). */
async function galleryCases(): Promise<GalleryCase[]> {
  try {
    return (await getGallery()).cases;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[guide] the before and after gallery could not be read from WordPress:", error instanceof Error ? error.message : error);
    return [];
  }
}

/** The first cases of each named category of the gallery, as compare sliders; the photos (1944px wide) come resized. */
function pickCases(gallery: GalleryCase[], wanted: GuideContent["cases"]): BeforeAfterCase[] {
  return wanted
    .flatMap(([category, count, name]) =>
      gallery
        .filter((c) => plain(c.label) === plain(category) && !isDesignedPhoto(c.photo.width, c.photo.height))
        .slice(0, count)
        .map((c) => ({ ...c, label: name ?? c.label })),
    )
    .map((c, i) => ({ n: i + 1, id: String(i + 1).padStart(2, "0"), view: "", fx: 50, src: optimized(c.photo.src, 1200), dir: comboDir(c.photo.src), treat: c.label }));
}

/**
 * A category guide ready for the page, or null when the address has none: the words of config/guides, each
 * treatment's price from WooCommerce and page from WordPress, and the before and after cases from the
 * gallery. Whatever cannot be read is left out; the page itself always shows.
 */
export async function getGuideView(slug: string): Promise<GuideView | null> {
  const guide = Object.hasOwn(GUIDES, slug) ? GUIDES[slug] : undefined;
  if (!guide) return null;
  const [prices, lists, gallery] = await Promise.all([getSitePrices(), getPostLists(), guide.cases.length ? galleryCases() : []]);
  const pages = new Map(lists.procedures.map((p) => [p.slug, p.path]));
  return {
    ...guide,
    groups: guide.groups.map((g) => ({
      ...g,
      items: g.items.map((t) => ({ ...t, from: fromPrice(prices, t.price), page: pages.get(PAGE_SLUGS[t.id] ?? t.id) ?? "" })),
    })),
    cases: pickCases(gallery, guide.cases),
  };
}
