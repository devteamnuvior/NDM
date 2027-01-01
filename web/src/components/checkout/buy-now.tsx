"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { cartKey, getCartLines, setCartQty } from "@/lib/cart";
import type { CatalogEntry } from "@/lib/cart-catalog";
import { pagePath } from "@/lib/routes";

/** Puts the package of a direct checkout link (/buy?item=<product>-<variation>) in the cart, then opens the checkout. */
export function BuyNow({ entry }: { entry: CatalogEntry }) {
  const router = useRouter();
  useEffect(() => {
    const { productId, variationId, cat, name, label, price, unit, was, code } = entry;
    const key = cartKey(productId, variationId);
    /* opening the link again, or going back to it, must not add a second one */
    if (!getCartLines().some((l) => l.key === key)) setCartQty({ key, cat, name, label, price, unit, was: was || undefined, code: code || undefined, productId, variationId }, 1);
    router.replace(pagePath("checkout"));
  }, [entry, router]);
  return (
    <p role="status" className="mx-auto min-h-[50vh] max-w-[1180px] px-[var(--gx)] py-24 text-center font-inter text-[16px] text-ndm-muted">
      Opening your checkout…
    </p>
  );
}
