"use client";

import { useSyncExternalStore } from "react";
import { BF_SALE } from "@/config/black-friday";
import { NEW_YEAR_PICTURES } from "@/config/new-year-pictures";
import { withBase } from "@/lib/base-path";
import { pagePath } from "@/lib/routes";
import { GiftGlyph } from "@/components/black-friday/gift-glyph";

const noop = () => () => {};

/** The offer line on this badge: the sale's own headline, the same as the bottom tab (user, 2026-11-19; was a typed "Up to 60% off"). */
const BADGE = BF_SALE.badge;

/**
 * The running sale as a small badge on the treatment pages' booking form (user, 2026-11-18): the bottom tab's
 * look with the sale's name and its offer line, linking to the sale page; since 2026-12-15 (user) the Holiday
 * Sale's red velvet with the champagne gold % mark (`.bfb*` in `styles/black-friday.css`).
 * Shown in the browser only (it reads the clock) and left out once the sale is over.
 */
export function BfFormBadge() {
  /* the time of the first browser render; null on the server */
  const now = useSyncExternalStore(noop, () => Date.now(), () => null);
  if (now === null || now < new Date(BF_SALE.start).getTime() || (BF_SALE.end !== null && now > new Date(BF_SALE.end).getTime())) return null;
  return (
    <a href={withBase(pagePath(BF_SALE.page))} className="bfb" aria-label={`${BF_SALE.name}, ${BADGE}. See the offers`}>
      <span aria-hidden="true" className="bfb-spark">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small drawn firework */}
        <img src={withBase(NEW_YEAR_PICTURES.gold)} width={820} height={820} alt="" loading="lazy" decoding="async" />
      </span>
      <span aria-hidden="true" className="bfb-mark">
        <GiftGlyph />
      </span>
      <span className="bfb-text" aria-hidden="true">
        <span className="bfb-label">{BF_SALE.name}</span>
        <span className="bfb-badge">{BADGE}</span>
      </span>
    </a>
  );
}
