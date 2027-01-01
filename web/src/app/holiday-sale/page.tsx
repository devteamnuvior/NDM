import type { Metadata } from "next";
import { bfsMax } from "@/components/bf-sale/data";
import { VipSaleV2 } from "@/components/sale/vip-sale-v2";
import { VipClass } from "@/components/vip-sale/vip-class";
import { HOLIDAY_LIST_KEY, HOLIDAY_SALE } from "@/config/holiday-sale";
import { BLACK_FRIDAY_COPY } from "@/config/sale";
import type { CampaignPhase } from "@/lib/campaign";
import { pagePath } from "@/lib/routes";
import { buildSale } from "@/lib/sale";
import { absolute } from "@/lib/seo";

/*
 * The Holiday Sale page (user, 2026-12-07): the Black Friday page renamed and dressed for the holidays, on the VIP Sale
 * page's layout (components/sale/vip-sale-v2.tsx) with its own words (config/holiday-sale.ts) in the holiday colours
 * (class "vhol" on <html>, styles/page-holiday-sale.css and holiday-sale.css). Deals, prices and the campaign are
 * WooCommerce's: every phase after the VIP Sale is shown here, so a holiday phase added to the campaign is too.
 * /black-friday sends visitors here (next.config.ts).
 */

const mine = (phase: CampaignPhase) => phase.id !== "vip";
const view = () => buildSale({ look: "bfs", planKey: HOLIDAY_LIST_KEY, copy: BLACK_FRIDAY_COPY, mine, after: "" });

export async function generateMetadata(): Promise<Metadata> {
  const { deals, phases, copy } = await view();
  const fill = (text: string) => text.replaceAll("{{max}}", String(bfsMax(deals))).replaceAll("{{day}}", phases.at(-1)?.day ?? "");
  const title = fill(HOLIDAY_SALE.title);
  const description = fill(HOLIDAY_SALE.description);
  const path = pagePath("holidaySale");
  return { title, description, alternates: { canonical: absolute(path) }, openGraph: { title, description, url: absolute(path), images: [absolute(copy.hero.photo.src)] } };
}

/** The page with its deals and prices, both from WooCommerce. */
async function Sale() {
  return <VipSaleV2 view={await view()} words={HOLIDAY_SALE} />;
}

/** It has its own header and footer, so it sits outside the (site) layout. */
export default function HolidaySalePage() {
  return (
    <>
      <VipClass extra="vhol" />
      {/* no Suspense around it: everything it reads is cached, so the page's content is in the first HTML */}
      <Sale />
      {/* the page's look hangs on classes on <html>, set by a script placed after the content */}
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("vip","vhol")' }} />
    </>
  );
}
