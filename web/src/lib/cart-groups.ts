import type { CartLine } from "@/lib/cart";

/** The cart's lines under the price-list category each was added from (user, 2027-01-01), in the order they were first added. */
export interface CartGroup<L> {
  cat: string;
  lines: L[];
  /** Number of items. */
  count: number;
}

export function cartGroups<L extends Pick<CartLine, "cat" | "qty">>(lines: L[]): CartGroup<L>[] {
  const groups = new Map<string, CartGroup<L>>();
  for (const l of lines) {
    const g = groups.get(l.cat) ?? { cat: l.cat, lines: [], count: 0 };
    g.lines.push(l);
    g.count += l.qty;
    groups.set(l.cat, g);
  }
  return [...groups.values()];
}
