"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BfTimer, useBfClock } from "@/components/black-friday/bf-timer";
import { BF_SALE } from "@/config/black-friday";
import { pageFromPathname, pagePath } from "@/lib/routes";
import { withBase } from "@/lib/base-path";

/**
 * The sale tab (the Holiday Sale since 2026-12-08, Black Friday before) at the bottom centre of every page; it opens a full-width panel with the countdown
 * and the link to the sale. It always shows Black Friday (user, 2026-11-19: also during the VIP Sale, which
 * showed the VIP Sale here until then). Not shown on the sale page itself, or once the sale has ended. Browser only.
 */
export function BfDock() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  /* The countdown is in the panel, so it only counts the seconds while the panel is open. Closed, it looked at the
     clock every second all the same and changed a digit nobody could see: a change to the page, once a second on
     every page, that the browser had to answer by working the page out again. Closed, once a minute is enough to
     know when the sale has ended. */
  const bf = useBfClock(open ? 1000 : 60_000);
  const t = bf;
  const name = BF_SALE.name;
  const sale = BF_SALE;
  const [shown, setShown] = useState(false);
  const tab = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setShown(true), 900);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => tab.current?.focus({ preventScroll: true }));
  };

  /* not on the checkout: there it would sit over the form's fields on a phone */
  const page = pageFromPathname(pathname);
  if (page === "blackFridaySale" || page === "holidaySale" || page === "checkout" || bf.over) return null;
  return (
    <>
      <div className={`bfd-scrim ${open ? "is-on" : ""}`} onClick={close} aria-hidden="true" />
      <button ref={tab} type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="bfd-panel" className={`bfd-tab ${shown && !open ? "is-on" : ""}`}>
        <span aria-hidden="true" className="bfd-mark font-aeonik">
          %
        </span>
        <span className="bfd-label">
          {name}
        </span>
        <span className="bfd-badge">{sale.badge}</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 15 6-6 6 6" />
        </svg>
      </button>
      <section id="bfd-panel" role="dialog" aria-modal="false" aria-label={name} className={`bfd-panel ${open ? "is-open" : ""}`} inert={!open}>
        <span aria-hidden="true" className="bfd-tape" />
        {/* snow lying along the panel's top edge (user, 2026-12-08) */}
        <span aria-hidden="true" className="bfd-drift" />
        <button type="button" onClick={close} aria-label={`Close the ${name} panel`} className="bfd-close">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div className="mx-auto grid max-w-[1180px] gap-8 px-[var(--gx)] pt-10 pb-[calc(28px+env(safe-area-inset-bottom))] lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:items-center lg:gap-14 lg:pt-14 lg:pb-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-1.5 font-inter text-[12px] font-semibold tracking-[.16em] text-white/85 uppercase">
              <i aria-hidden="true" className="bfd-dot" />
              {name} · {sale.when}
            </p>
            <h2 className="mt-4 font-aeonik text-[clamp(44px,6vw,84px)] leading-[.92] font-normal tracking-[-0.04em] text-white">
              {name}<span className="text-[#EE3A45]">.</span>
            </h2>
            <p className="mt-4 max-w-[46ch] font-inter text-[15.5px] leading-[1.6] text-white/75">
              <b className="font-semibold text-white">{sale.badge} selected treatments</b> at both Toronto clinics. Build your plan, then book a free consultation to claim it.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={withBase(pagePath("holidaySale"))} className="btn bfd-cta">
                <img src={withBase("/assets/holiday/snow-1.webp")} width={424} height={77} alt="" aria-hidden="true" decoding="async" className="bfd-cap" />
                See the {name} deals
              </a>
            </div>
          </div>
          {/* the countdown on a velvet card, like the price card of the Holiday Sale page: the gold bow on one corner, snow on the other */}
          <div className="bfd-card">
            <img src={withBase("/assets/holiday/bow-gold.webp")} width={320} height={313} alt="" aria-hidden="true" decoding="async" className="bfd-card-bow" />
            <img src={withBase("/assets/holiday/snow-6.webp")} width={69} height={61} alt="" aria-hidden="true" decoding="async" className="bfd-card-snow" />
            <p className="mb-3 flex items-center justify-between gap-3 font-inter text-[12px] font-semibold tracking-[.16em] text-white/65 uppercase">
              <span>{t.live ? "Offers end in" : `${name} starts in`}</span>
              <span className="hidden text-white/45 sm:inline">{t.live ? BF_SALE.ends : ""}</span>
            </p>
            <BfTimer t={t} size="lg" />
            {t.live ? (
              <div className="mt-5">
                <div className="bft-bar">
                  <i style={{ width: `${(t.pct * 100).toFixed(1)}%` }} />
                </div>
                <p className="mt-2 font-inter text-[12.5px] text-white/55">{Math.round(t.pct * 100)}% of the {name} has passed</p>
              </div>
            ) : (
              null
            )}
          </div>
        </div>
      </section>
    </>
  );
}
