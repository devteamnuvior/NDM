"use client";

import { useCart } from "@/hooks/use-cart";
import type { PriceCategoryView } from "@/lib/pricing-view";

/** The WooCommerce products of a price-list category, its special lines included. */
export const productsOf = (c: Pick<PriceCategoryView, "items" | "extras">): number[] => [...c.items, ...c.extras].map((x) => x.id);

/**
 * What the cart holds from one category or treatment of a price list (user, 2027-01-01: the list is long), nothing when
 * it holds none of it: "In your cart: Dysport, 60 units"; with `brief` the count only, for small places.
 */
export function InCart({ products, brief, className = "" }: { products: number[]; brief?: boolean; className?: string }) {
  const { lines } = useCart();
  const taken = lines.filter((l) => l.productId && products.includes(l.productId));
  if (!taken.length) return null;
  const count = taken.reduce((n, l) => n + l.qty, 0);
  if (brief)
    return (
      <em className={`inc-n ${className}`}>
        {count}
        <span className="sr-only"> in your cart</span>
      </em>
    );
  return (
    <span className={`inc ${className}`}>
      <svg width={14} height={14} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="8" fill="currentColor" />
        <path d="M4.6 8.3l2.3 2.3 4.5-4.9" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>
        In your cart: <b>{taken.map((l) => `${l.name}${l.label && l.label !== "Price" ? `, ${l.label}` : ""}${l.qty > 1 ? ` (${l.qty})` : ""}`).join("; ")}</b>
      </span>
    </span>
  );
}
