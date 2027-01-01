import type { BoxGroup, BoxItem, BoxOpt } from "@/config/boxing-day";
import { hasBoxingGift } from "@/lib/boxing-gift";
import { money } from "@/lib/cart";
import { bogoNote, isBogo, isBundle } from "@/lib/price-book";
import { tagWords, type PriceCategoryView, type PriceItemView, type PriceOptionView } from "@/lib/pricing-view";

/*
 * The New Year Sale page's price list (user, 2027-01-01), built from the Pricing page's own view of WooCommerce
 * (lib/pricing-view.ts) in the shape the sale page draws (config/boxing-day.ts: groups, treatments, packages).
 * No price is typed: every figure is WooCommerce's or worked out from it, so this page, the Pricing page and the cart
 * agree by construction. The rows read as the team's planning sheet words them: a "buy 1 get 1 free" package keeps its
 * price, says what the second package is worth and gives the price of one session over both.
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
  const t = tagWords(tag);
  const buy = /^(BUY \d+)\s+(GET .+)$/.exec(t);
  return buy ? { a: buy[1], b: buy[2] } : { a: t };
}

/** What comes free with a "buy 1 get 1 free" package, with its regular value. */
function secondFree(label: string, value: string): string {
  const c = countOf(label);
  const what = isBundle(label) || !c ? "Second package free" : /\bmore\b/i.test(label) ? `The same number of ${c.many} again, free` : /^\d+\s+\w+$/.test(label.trim()) ? `${c.n} more ${c.n > 1 ? c.many : c.one} free` : "Second package free";
  return `${what}, ${value} value`;
}

function row(category: string, treatment: string, o: PriceOptionView): BoxOpt {
  const line = { productId: o.productId, variationId: o.variationId, label: o.label, price: o.price, was: 0, free: bogoNote(o.tag, o.label) || undefined };
  const gift = hasBoxingGift(category, treatment, o.label);
  const c = countOf(o.label);
  if (isBogo(o.tag)) {
    const n = c && !isBundle(o.label) ? c.n * 2 : isBundle(o.label) ? 4 : 0;
    const one = c && !isBundle(o.label) ? c.one : "session";
    return { name: o.label, now: money(o.price), per: n ? `${money(cents(o.price / n))} per ${one} over both` : undefined, ...parts(o.tag), save: secondFree(o.label, money(o.price)), feat: true, gift, line };
  }
  if (o.was > o.price) {
    return { name: o.label, now: money(o.price), per: c && c.n > 1 ? `${money(cents(o.price / c.n))} per ${c.one}` : undefined, ...parts(o.tag), was: money(o.was), save: `You save ${money(cents(o.was - o.price))}`, feat: true, gift, line: { ...line, was: o.was } };
  }
  return { name: o.label, now: `${money(o.price)}${o.unit}`, ...parts(o.tag), feat: !!o.tag, gift, line };
}

/** The heading of a category or a treatment: its "from" price as the Pricing page shows it, and its offer. */
function head(d: PriceCategoryView | PriceItemView, withItem: boolean) {
  const s = d.fromSource;
  const badge = d.badge.length ? d.badge : d.offer ? [d.offer.toUpperCase()] : [];
  return {
    now: money(d.from),
    unit: d.fromUnit || undefined,
    was: s && s.was > 0 ? money(s.was) : undefined,
    a: badge[0],
    b: badge[1],
    low: s ? [withItem ? s.item : "", s.label === "Price" ? "" : s.label].filter(Boolean).join(", ") : undefined,
  };
}

export function newYearGroups(categories: PriceCategoryView[]): BoxGroup[] {
  return categories.map((c): BoxGroup => {
    const items = c.items.map((it): BoxItem => {
      const opts = it.options.map((o) => row(c.name, it.name, o));
      const { low: _low, ...h } = head(it, false);
      void _low;
      return { id: `t-${c.id}-${it.id}`, name: it.name, sub: it.note || undefined, ...h, gift: opts.some((o) => o.gift), opts };
    });
    /* a category with one treatment shows that treatment's packages at once, as on the Pricing page */
    const single = items.length === 1;
    /* the category's special lines (the Aptos model call assessment), after its packages */
    const extras = c.extras.flatMap((x) => x.options.map((o): BoxOpt => ({ name: x.options.length > 1 ? `${x.name}, ${o.label}` : x.name, now: money(o.price), line: { productId: o.productId, variationId: o.variationId, label: o.label, price: o.price, was: 0 } })));
    return {
      id: `c-${slug(c.id)}`,
      count: `${c.items.length} treatment${c.items.length === 1 ? "" : "s"}`,
      name: c.name,
      ...head(c, !single),
      gift: items.some((t) => t.gift),
      items: single ? [] : items,
      opts: [...(single ? items[0].opts : []), ...extras],
    };
  });
}
