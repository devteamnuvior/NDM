"use client";

import { useState } from "react";
import { CategoryView } from "@/components/pricing/category-view";
import { PriceList, type PriceListSale } from "@/components/pricing/price-list";
import { IconHalfProvider, SaleNameProvider } from "@/components/pricing/sale-tags";
import type { ShopPhotos } from "@/lib/price-shop";
import type { PriceCategoryView } from "@/lib/pricing-view";

/**
 * The Pricing page's price list (user, 2027-01-01; tried first as the draft /pricing-2, 2026-12-31): the Pricing page's own list (`PriceList`).
 * From 768px it is the same folding list as on /pricing. On phones a category opens as its own view (`CategoryView`:
 * photo, a way to choose a treatment, its options with the add button) and nothing folds open.
 */
export function PriceShop({ categories, total, sale = null, photos }: { categories: PriceCategoryView[]; total: number; sale?: PriceListSale | null; photos: ShopPhotos }) {
  /* the category whose view is open, and the treatment it starts on (a search result) */
  const [view, setView] = useState<{ id: string; first?: number } | null>(null);
  const open = view ? categories.find((c) => c.id === view.id) : undefined;
  return (
    <>
      <PriceList categories={categories} total={total} sale={sale} onView={(c, first) => setView({ id: c.id, first })} />
      {open && (
        /* the view's offer pills read as the list's do: no sale name, a flame half beside a one-part offer */
        <SaleNameProvider shown={false}>
          <IconHalfProvider shown>
            <CategoryView key={open.id} cat={open} photos={photos} sale={sale} first={view?.first} onClose={() => setView(null)} />
          </IconHalfProvider>
        </SaleNameProvider>
      )}
    </>
  );
}
