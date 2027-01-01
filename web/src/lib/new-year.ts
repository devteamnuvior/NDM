import type { BoxGroup, BoxItem, BoxOpt } from "@/config/boxing-day";
import { money } from "@/lib/cart";
import { bogoNote, isBogo, isBundle } from "@/lib/price-book";
import { tagWords, type PriceCategoryView, type PriceItemView, type PriceOptionView } from "@/lib/pricing-view";

/*
 * The New Year Sale page's price list (user, 2027-01-01), built from the Pricing page's own view of WooCommerce
 * (lib/pricing-view.ts) in the shape the sale page draws (config/boxing-day.ts: groups, treatments, packages).
 * No price is typed: every figure is WooCommerce's or worked out from it, so this page, the Pricing page and the cart
 * agree by construction. The names are the January Edit's own (lib/shown-names.ts). A "buy 1 get 1 free" package keeps its regular price and says
 * "Second package free", in the words of the January Edit page (user, 2027-01-01).
 * No server code, so a check script can run it too.
 */

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** How many an option's label covers and what one is called ("Package of 3" -> 3 sessions). */
function countOf(label: string): { n: number; one: string; many: string } | null {
  const m = /(\d+)\s*(unit|syringe|session|vial|treatment|zone)s?\b/i.exec(label);
  if (m) return { n: Number(m[1]), one: m[2].toLowerCase(), many: `${m[2].toLowerCase()}s` };
  const p = /package of (\d+)/i.exec(label);
  return p ? { n: Number(p[1]), one: "session", many: "sessions" } : null;
}

const cents = (n: number) => Math.round(n * 100) / 100;

/** A tag in the badge's one or two parts: "BUY 1" | "GET 1 FREE", "30% OFF". */
function parts(tag: string | undefined): { a?: string; b?: string } {
  if (!tag) return {};
  const t = tagWords(tag).replace(/(\d),(\d{3})/, "$1$2").replace(/GET (\d+%) OFF 2ND$/, "GET 2ND $1 OFF");
  const buy = /^(BUY \d+)\s+(GET .+)$/.exec(t);
  return buy ? { a: buy[1], b: buy[2] } : { a: t };
}

function row(o: PriceOptionView): BoxOpt {
  const line = { productId: o.productId, variationId: o.variationId, label: o.label, price: o.price, was: 0, free: bogoNote(o.tag, o.label) || undefined };
  const gift = !!o.gift;
  const c = countOf(o.label);
  if (isBogo(o.tag)) {
    /* the regular price of one package; the price of a session is that package's own (user, 2027-01-01) */
    const per = c && c.n > 1 && !isBundle(o.label) ? `${money(cents(o.price / c.n))} per ${c.one}` : undefined;
    return { name: o.label, now: money(o.price), per, ...parts(o.tag), save: "Second package free", feat: true, gift, line };
  }
  if (o.was > o.price) {
    return { name: o.label, now: money(o.price), per: c && c.n > 1 ? `${money(cents(o.price / c.n))} per ${c.one}` : undefined, ...parts(o.tag), was: money(o.was), save: `You save ${money(cents(o.was - o.price))}`, feat: true, gift, line: { ...line, was: o.was } };
  }
  return { name: o.label, now: `${money(o.price)}${o.unit}`, per: c && c.n > 1 && !isBundle(o.label) ? `${money(cents(o.price / c.n))} per ${c.one}` : undefined, ...parts(o.tag), feat: !!o.tag, gift, line };
}

/** The heading of a category or a treatment: its offer and its "from" price as the Pricing page shows it, but a "buy 1
 *  get 1 free" price is the regular one, never halved and never struck through (user, 2026-12-31). */
function head(d: PriceCategoryView | PriceItemView, items: PriceItemView[], withItem: boolean) {
  const s = d.fromSource;
  /* "up to" only where the packages' percentages differ */
  const percents = new Set(items.flatMap((it) => it.options.map((o) => /(\d+)%\s*OFF$/i.exec(tagWords(o.tag ?? ""))?.[1]).filter(Boolean)));
  const badge = percents.size > 1 && /^up to/i.test(d.offer) ? [d.offer.toUpperCase()] : d.badge.length ? d.badge : d.offer ? [d.offer.toUpperCase()] : [];
  const offer = parts(badge.join(" "));
  return {
    now: money(d.from),
    unit: d.fromUnit || undefined,
    was: s && s.was > 0 ? money(s.was) : undefined,
    ...offer,
    low: s ? [withItem ? s.item : "", s.label === "Price" ? "" : s.label].filter(Boolean).join(", ") : undefined,
  };
}

/** The ids of a category and of a treatment on the sale page. */
export const groupId = (categoryId: string) => `c-${slug(categoryId)}`;
export const treatmentId = (categoryId: string, productId: number) => `t-${categoryId}-${productId}`;

export function newYearGroups(categories: PriceCategoryView[]): BoxGroup[] {
  return categories.map((c): BoxGroup => {
    const items = c.items.map((it): BoxItem => {
      const opts = it.options.map((o) => row(o));
      const { low: _low, ...h } = head(it, [it], false);
      void _low;
      return { id: treatmentId(c.id, it.id), name: it.name, sub: it.note || undefined, ...h, gift: opts.some((o) => o.gift), opts };
    });
    /* a category with one treatment shows that treatment's packages at once, as on the Pricing page */
    const single = items.length === 1;
    /* the category's special lines (the Aptos model call assessment), after its packages */
    const extras = c.extras.flatMap((x) => x.options.map((o): BoxOpt => ({ name: x.options.length > 1 ? `${x.name}, ${o.label}` : x.name, now: money(o.price), line: { productId: o.productId, variationId: o.variationId, label: o.label, price: o.price, was: 0 } })));
    return {
      id: groupId(c.id),
      count: `${c.items.length} treatment${c.items.length === 1 ? "" : "s"}`,
      name: c.name,
      ...head(c, c.items, !single),
      gift: items.some((t) => t.gift),
      items: single ? [] : items,
      opts: [...(single ? items[0].opts : []), ...extras],
    };
  });
}
