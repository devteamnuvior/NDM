"use client";

import { useSyncExternalStore } from "react";
import { GiftGlyph } from "@/components/black-friday/gift-glyph";
import { BF_SALE } from "@/config/black-friday";
import { withBase } from "@/lib/base-path";
import { pagePath } from "@/lib/routes";

const noop = () => () => {};

/** Whether Boxing Day is running now, by the browser's clock; false on the server. `?boxing` in the address previews it. */
function useBoxingLive() {
  return useSyncExternalStore(
    noop,
    () => {
      const now = Date.now();
      return (now >= Date.parse(BF_SALE.start) && now <= Date.parse(BF_SALE.end)) || window.location.search.includes("boxing");
    },
    () => false,
  );
}

/**
 * The Boxing Day gift on a package of the price list (user, 2026-12-24): "+ $512 FREE · See gift", a link to the
 * gift on the Boxing Day page. Shown only on the sale's days.
 */
export function GiftTag({ where }: { where: string }) {
  if (!useBoxingLive()) return null;
  return (
    <a href={withBase(`${pagePath(BF_SALE.page)}#gift`)} className="bxg" aria-label={`$512 free gift with ${where}: an Exosome treatment in clinic and 2 home care gifts. See the gift`}>
      <span className="bxg-a">
        <GiftGlyph size={13} />+ $512 FREE
      </span>
      <span className="bxg-b">See gift</span>
    </a>
  );
}
