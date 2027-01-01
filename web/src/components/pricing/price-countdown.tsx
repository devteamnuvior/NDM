"use client";

import { Fragment, useSyncExternalStore } from "react";
import { useBfClock } from "@/components/black-friday/bf-timer";
import { BF_SALE } from "@/config/black-friday";
import { withBase } from "@/lib/base-path";
import { pagePath } from "@/lib/routes";

const noop = () => () => {};

/**
 * The sale card under the Pricing page's header (the New Year Sale since 2027-01-01, with no countdown while the sale has
 * no last day; first the Black Friday countdown, user, 2026-11-18: "so people buy sooner"):
 * a black card with the circling gold edge of the page's sale banner, the time left in four tiles and a link to
 * the sale. Before the sale it counts to the start, during it to the end, and it is left out once the sale is over.
 * Drawn in the browser only (it reads the clock).
 */
export function PriceCountdown() {
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const t = useBfClock();
  if (!ready || t.over) return null;
  /* live with no last day (config/black-friday.ts) */
  const still = t.open && t.live;
  const cells: [number, string][] = [
    [t.d, "Days"],
    [t.h, "Hours"],
    [t.m, "Mins"],
    [t.s, "Secs"],
  ];
  return (
    <section aria-label={still ? BF_SALE.name : `${BF_SALE.name} countdown`} className="pcd-wrap relative z-10 bg-ndm-paper px-[var(--gx)]">
      <div className="pcd mx-auto max-w-[1040px]">
        <div className="pcd-copy">
          <p className="pcd-tag">
            <i aria-hidden="true" />
            {BF_SALE.name} · {BF_SALE.when}
          </p>
          <p className="pcd-title font-aeonik">
            {BF_SALE.name} <span className="tt-strong">{still ? "is on" : t.live ? "ends in" : "starts in"}</span>
          </p>
          <p className="pcd-text">
            <b>{BF_SALE.off} on {BF_SALE.offOn}</b>, and <b>a free $512 gift with selected packages</b>: an Exosome treatment in clinic and two home care gifts. {still ? "For a limited time, at both clinics." : t.live ? `Offers end ${BF_SALE.ends}, Toronto time.` : `${BF_SALE.when}, at both clinics.`}
          </p>
        </div>
        {/* a sale with no last day has nothing to count down to: the offer stands in the timer's place */}
        {still && (
          <p className="pcd-deal font-aeonik" aria-hidden="true">
            Buy 1 <span className="tt-strong">get 1 free</span>
          </p>
        )}
        {!still && <div className="pcd-time" role="timer" aria-label={`${t.d} days, ${t.h} hours and ${t.m} minutes`}>
          {cells.map(([n, label], k) => (
            <Fragment key={label}>
              {k > 0 && (
                <span className="pcd-sep font-aeonik" aria-hidden="true">
                  :
                </span>
              )}
              <span className="pcd-cell" aria-hidden="true">
                <span className="pcd-num font-aeonik">{String(n).padStart(2, "0")}</span>
                <span className="pcd-lab">{label}</span>
              </span>
            </Fragment>
          ))}
        </div>}
        <a href={withBase(pagePath(BF_SALE.page))} className="btn pcd-btn">
          See {BF_SALE.name} offers
        </a>
      </div>
    </section>
  );
}
