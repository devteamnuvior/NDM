import type { Metadata } from "next";
import { BoxingDay } from "@/components/sale/boxing-day";
import { VipClass } from "@/components/vip-sale/vip-class";
import { BOXING_DAY, BOXING_DAY_PATH, BOXING_PRICES } from "@/config/boxing-day";
import { absolute } from "@/lib/seo";

/*
 * The Boxing Day page (user, 2026-12-23), a review build in the Holiday Sale page's look (class "vip vhol" on <html>).
 * Its price list is a copy of the team's planning sheet, not WooCommerce's (see config/boxing-day.ts), so the page is
 * kept out of search engines and is linked from nowhere until those prices are in WooCommerce.
 */
export const metadata: Metadata = { title: BOXING_DAY.title, description: BOXING_DAY.description, alternates: { canonical: absolute(BOXING_DAY_PATH) }, robots: { index: false, follow: false } };

/** It has its own header and footer, so it sits outside the (site) layout. */
export default function BoxingDayPage() {
  return (
    <>
      <VipClass extra="vhol" />
      <BoxingDay groups={BOXING_PRICES.groups} best={BOXING_PRICES.best} />
      {/* the page's look hangs on classes on <html>, set by a script placed after the content */}
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("vip","vhol")' }} />
    </>
  );
}
