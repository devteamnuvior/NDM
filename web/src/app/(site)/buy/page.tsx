import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BuyNow } from "@/components/checkout/buy-now";
import { NEW_YEAR_PATH } from "@/config/new-year";
import { findEntry, getCartCatalog, type CatalogEntry } from "@/lib/cart-catalog";
import { WordPressError } from "@/lib/wordpress";

/*
 * A direct checkout link for emails (user, 2026-12-23): /buy?item=<product ID>-<variation ID>, for example /buy?item=54-57,
 * puts one of that package in the visitor's cart and opens the checkout. The address holds WooCommerce IDs only:
 * never a price (the cart always takes WooCommerce's own) and nothing about the person the email went to.
 * A package that is no longer on the price list, or an address that is not one, opens the sale page (the New Year Sale since 2027-01-01).
 */
export const metadata: Metadata = { title: "Opening your checkout, NewDermaMed Toronto", robots: { index: false, follow: false } };

async function lookUp(item: string | string[] | undefined): Promise<CatalogEntry | null> {
  const ids = /^(\d{1,9})-(\d{1,9})$/.exec(typeof item === "string" ? item : "");
  if (!ids) return null;
  try {
    return findEntry(await getCartCatalog(), { productId: Number(ids[1]), variationId: Number(ids[2]) });
  } catch (error) {
    if (!(error instanceof WordPressError)) throw error;
    return null; /* WooCommerce cannot be reached */
  }
}

async function Content({ searchParams }: { searchParams: Promise<{ item?: string | string[] }> }) {
  const { item } = await searchParams;
  const entry = await lookUp(item);
  if (!entry) redirect(NEW_YEAR_PATH);
  return <BuyNow entry={entry} />;
}

export default function Page({ searchParams }: { searchParams: Promise<{ item?: string | string[] }> }) {
  return (
    <main id="main" data-shell="inner" data-page="cart">
      <Suspense fallback={null}>
        <Content searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
