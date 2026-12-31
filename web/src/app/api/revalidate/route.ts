import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { warmPagesSoon } from "@/lib/warm-pages";
import { WP_TAGS } from "@/lib/wordpress";

/**
 * POST /api/revalidate: WordPress says "the price list changed" (the ndm-pricing plugin calls this after
 * a product, a variation or a category is saved in wp-admin), or "a page changed" (the ndm-headless
 * plugin, for the legal documents), or "the Before & After gallery changed", or "a concern page changed", or "a procedure page changed", or "the Aptos page changed", or "the About page changed", or "the Procedures page changed", or "the VIP Sale page changed", or "the blog changed", or "the site settings changed", and the cached copy is dropped. The call
 * must carry the shared secret; it can only clear the tags listed here, never read or change data.
 */
const TAGS = new Set<string>([WP_TAGS.pricing, WP_TAGS.type("pages"), WP_TAGS.beforeAfter, WP_TAGS.concerns, WP_TAGS.procedures, WP_TAGS.aptos, WP_TAGS.about, WP_TAGS.proceduresHub, WP_TAGS.vipSale, WP_TAGS.home, WP_TAGS.blog, WP_TAGS.siteSettings]);

function secretMatches(given: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET?.trim();
  if (!secret || secret.length < 32 || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

  if (!secretMatches(request.headers.get("x-ndm-revalidate"))) {
    return Response.json({ revalidated: false }, { status: 401, headers });
  }

  let tag: unknown;
  try {
    tag = ((await request.json()) as { tag?: unknown }).tag;
  } catch {
    tag = undefined;
  }
  if (typeof tag !== "string" || !TAGS.has(tag)) {
    return Response.json({ revalidated: false }, { status: 400, headers });
  }

  /* A soft refresh (user, 2026-12-31): the stored copy is marked old, not dropped. The next visit to a page that
     uses the tag still gets the old copy while a new one is made behind it; visits after that get the new one.
     Dropping it at once ({ expire: 0 }) made Next.js 16.4.6 answer the first in-site navigation to a concern,
     procedure or Aptos page with an empty frame, which failed in the browser ("This page couldn't load"). The cart
     and the checkout never use a stored price: they ask WooCommerce every time. */
  revalidateTag(tag, "max");
  /* the server makes that first visit itself, to the main pages and every concern and procedure page, one at a time */
  warmPagesSoon();
  return Response.json({ revalidated: true }, { headers });
}
