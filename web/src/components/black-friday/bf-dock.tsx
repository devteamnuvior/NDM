"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BfTimer, useBfClock } from "@/components/black-friday/bf-timer";
import { BF_SALE } from "@/config/black-friday";
import { pageFromPathname, pagePath } from "@/lib/routes";
import { withBase } from "@/lib/base-path";
import { NEW_YEAR } from "@/config/new-year";
import { GiftGlyph } from "@/components/black-friday/gift-glyph";

/**
 * The sale tab (Boxing Day since 2026-12-24, told around its free $512 gift; the Holiday Sale and Black Friday before) at the bottom centre of every page; it opens a full-width panel with the countdown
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
  if (page === "blackFridaySale" || page === "holidaySale" || page === "boxingDay" || page === "checkout" || bf.over) return null;
  return (
    <>
      <div className={`bfd-scrim ${open ? "is-on" : ""}`} onClick={close} aria-hidden="true" />
      <button ref={tab} type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="bfd-panel" className={`bfd-tab ${shown && !open ? "is-on" : ""}`}>
        <span aria-hidden="true" className="bfd-mark">
          <GiftGlyph />
        </span>
        <span className="bfd-label">
          {sale.hello}
        </span>
        <span aria-hidden="true" className="bfd-spark"><img src={withBase(NEW_YEAR.gold)} width={820} height={820} alt="" decoding="async" /></span>
        <span className="bfd-badge">{sale.badge}</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 15 6-6 6 6" />
        </svg>
      </button>
      <section id="bfd-panel" role="dialog" aria-modal="false" aria-label={name} className={`bfd-panel ${open ? "is-open" : ""}`} inert={!open}>
        <span aria-hidden="true" className="bfd-tape" />
        {/* the New Year sky (user, 2026-12-30): two fireworks that open once with the panel */}
        <span aria-hidden="true" className="bfd-sky">
          <img src={withBase(NEW_YEAR.gold)} width={820} height={820} alt="" loading="lazy" decoding="async" className="is-gold" />
          <img src={withBase(NEW_YEAR.blue)} width={560} height={560} alt="" loading="lazy" decoding="async" className="is-blue" />
        </span>
        <button type="button" onClick={close} aria-label={`Close the ${name} panel`} className="bfd-close">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div className="mx-auto grid max-w-[1180px] gap-7 px-[var(--gx)] relative pt-9 pb-[calc(24px+env(safe-area-inset-bottom))] lg:grid-cols-[minmax(0,1fr)_minmax(0,470px)] lg:items-center lg:gap-14 lg:pt-12 lg:pb-11">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-1.5 font-inter text-[12px] font-semibold tracking-[.16em] text-white/85 uppercase">
              <i aria-hidden="true" className="bfd-dot" />
              {sale.hello} · {sale.when}
            </p>
            {/* the gift is the headline (user, 2026-12-24): the figure large in gold, what it is in one line */}
            <h2 className="bfd-h font-aeonik">
              <b className="bfd-512">$512</b> <span className="tt-strong">free gift</span>
            </h2>
            <p className="bfd-with font-aeonik">included with selected packages</p>
            <ul role="list" className="bfd-gifts">
              <li><b>1 ×</b><span>Exosome clinic treatment</span><s>$399</s></li>
              <li><b>1 ×</b><span>Crystal Fiber Mask</span><s>$65</s></li>
              <li><b>2 ×</b><span>Oxybiome makeup removers</span><s>$48</s></li>
            </ul>
            <p className="bfd-off font-aeonik">+ {sale.off.toLowerCase()} <span>selected treatments</span></p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a href={withBase(pagePath(sale.page))} className="btn bfd-cta max-sm:w-full">
                See the deals
              </a>
            </div>
          </div>
          {/* the Boxing Day picture with the countdown under it, on one card */}
          <div className="bfd-card">
            <a href={withBase(pagePath(sale.page))} className="bfd-pic" aria-label={`${name}: see the offer`} tabIndex={-1}>
              <img src={withBase("/assets/boxing-day/boxing-day-film-blue.webp")} width={1280} height={720} alt="" loading="lazy" decoding="async" />
            </a>
            <p className="mt-4 mb-3 flex items-center justify-between gap-3 font-inter text-[12px] font-semibold tracking-[.16em] text-white/65 uppercase">
              <span>{t.live ? "Offers end in" : `${name} sale starts in`}</span>
              <span className="hidden text-white/45 sm:inline">{t.live ? BF_SALE.ends : sale.when}</span>
            </p>
            <BfTimer t={t} size="md" />
          </div>
        </div>
      </section>
    </>
  );
}
