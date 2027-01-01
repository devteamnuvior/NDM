"use client";

import { useSyncExternalStore } from "react";
import { GiftGlyph } from "@/components/black-friday/gift-glyph";
import { BF_SALE } from "@/config/black-friday";
import { withBase } from "@/lib/base-path";
import { pagePath } from "@/lib/routes";

const noop = () => () => {};

/** Whether the site's sale (config/black-friday.ts: the New Year Sale since 2027-01-01, Boxing Day before) is running now, by the browser's clock; false on the server. `?boxing` in the address previews it. */
export function useBoxingLive() {
  return useSyncExternalStore(
    noop,
    () => {
      const now = Date.now();
      return (now >= Date.parse(BF_SALE.start) && (BF_SALE.end === null || now <= Date.parse(BF_SALE.end))) || window.location.search.includes("boxing");
    },
    () => false,
  );
}

/**
 * The Boxing Day gift on a package of the price list (user, 2026-12-24): "+ $512 FREE · See gift", a link to the
 * gift on the Boxing Day page. Shown only on the sale's days. On the sale page itself `onClick` opens its gift pop-up.
 */
export function GiftTag({ where, still, onClick }: { where: string; still?: boolean; onClick?: () => void }) {
  if (!useBoxingLive()) return null;
  /* on a heading the whole row is a button that opens the list, so the tag is words only, not a link */
  if (still)
    return (
      <span className="bxg bxg-still" aria-label={`$512 free gift with ${where}`}>
        <span className="bxg-a">
          <GiftGlyph size={13} />+ $512 FREE
        </span>
      </span>
    );
  const label = `$512 free gift with ${where}: an Exosome treatment in clinic and 2 home care gifts. See the gift`;
  const words = (
    <>
      <span className="bxg-a">
        <GiftGlyph size={13} />+ $512 FREE
      </span>
      <span className="bxg-b">See gift</span>
    </>
  );
  if (onClick)
    return (
      <button type="button" aria-haspopup="dialog" onClick={onClick} className="bxg" aria-label={label}>
        {words}
      </button>
    );
  return (
    <a href={withBase(`${pagePath(BF_SALE.page)}#gift`)} className="bxg" aria-label={label}>
      {words}
    </a>
  );
}

/** "+ $512" after a package's saving, as on the Boxing Day page; only on the sale's days. */
export function GiftPlus() {
  return useBoxingLive() ? <span className="bxg-plus"> + $512</span> : null;
}
