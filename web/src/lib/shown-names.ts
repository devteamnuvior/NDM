import names from "@/config/january-edit-names.json";
import type { PriceSource } from "@/lib/price-book";
import type { PriceCategoryView, PriceItemView, PricingView } from "@/lib/pricing-view";

/*
 * The names the price lists show (user, 2027-01-01): the January Edit's own where WooCommerce words them another way
 * ("LHR - Arms-Full" reads "Arms (Full)"), from config/january-edit-names.json by category slug, product and option
 * number. Names only, never a price. No server code.
 */
const NAMES = names as { categories: Record<string, string>; treatments: Record<string, { name?: string; note?: string }>; options: Record<string, string> };

export const shownCategory = (slug: string, name: string): string => NAMES.categories[slug] ?? name;
export const shownTreatment = (productId: number, name: string): string => NAMES.treatments[String(productId)]?.name ?? name;
export const shownNote = (productId: number, note: string): string => NAMES.treatments[String(productId)]?.note ?? note;
export const shownOption = (productId: number, variationId: number, label: string): string => NAMES.options[`${productId}:${variationId}`] ?? label;

/** A "from" price's source in the shown names. */
function shownSource(s: PriceSource | null, items: PriceItemView[]): PriceSource | null {
  const item = s && items.find((it) => it.name === s.item);
  const option = item && item.options.find((o) => o.label === s.label);
  return item ? { ...s, item: shownTreatment(item.id, s.item), label: option ? shownOption(option.productId, option.variationId, s.label) : s.label } : s;
}

/** The price list with the names the site shows; `source` keeps WooCommerce's own name of a treatment. */
export function withShownNames(view: PricingView): PricingView {
  const category = (c: PriceCategoryView): PriceCategoryView => ({
    ...c,
    name: shownCategory(c.id, c.name),
    fromSource: shownSource(c.fromSource, c.items),
    items: c.items.map((it) => ({
      ...it,
      source: it.name,
      name: shownTreatment(it.id, it.name),
      note: shownNote(it.id, it.note),
      fromSource: shownSource(it.fromSource, [it]),
      options: it.options.map((o) => ({ ...o, label: shownOption(o.productId, o.variationId, o.label) })),
    })),
    extras: c.extras.map((x) => ({ ...x, name: x.options.length === 1 ? shownOption(x.options[0].productId, x.options[0].variationId, x.name) : x.name })),
  });
  return { ...view, categories: view.categories.map(category) };
}
