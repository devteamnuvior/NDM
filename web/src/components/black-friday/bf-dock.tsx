"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BfTimer, useBfClock } from "@/components/black-friday/bf-timer";
import { BF_SALE } from "@/config/black-friday";
import { NEW_YEAR_PICTURES } from "@/config/new-year-pictures";
import { pageFromPathname, pagePath } from "@/lib/routes";
import { withBase } from "@/lib/base-path";
import { GiftGlyph } from "@/components/black-friday/gift-glyph";

const IconPlay = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z" /></svg>;

/**
 * The sale's film in the panel's card (user, 2027-01-01): its cover with a play button; the film is asked for on the
 * click only, plays in place with sound and goes back to its cover at the end. It is paused when the panel closes.
 * Nothing of it is in the page until the panel has been opened once (`seen`), so a page never loads the cover for a
 * panel nobody opened.
 */
function DockFilm({ film, name, open, seen }: { film: { src: string; poster: string }; name: string; open: boolean; seen: boolean }) {
  const [on, setOn] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!open) video.current?.pause();
  }, [open]);
  const ended = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    setOn(false);
  };
  return (
    <div className="bfd-pic bfd-film">
      {seen && !on && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- the film's cover, a plain file beside the film on our server */}
          <img src={film.poster} width={1280} height={720} alt="" decoding="async" />
          <button type="button" onClick={() => setOn(true)} className="bfd-play" aria-label={`Play the ${name} video`}><span><IconPlay /></span></button>
        </>
      )}
      {on && <video ref={video} src={film.src} poster={film.poster} controls autoPlay playsInline preload="auto" onEnded={ended} aria-label={`The ${name} offer explained`} />}
    </div>
  );
}

/**
 * The sale tab (the New Year Sale since 2027-01-01; Boxing Day, told around its free $512 gift, the Holiday Sale and Black Friday before) at the bottom centre of every page; it opens a full-width panel with the countdown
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
  /* the panel has been opened at least once: only then is the film's cover asked for */
  const [seen, setSeen] = useState(false);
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
  if (page === "blackFridaySale" || page === "holidaySale" || page === "boxingDay" || page === "newYearSale" || page === "checkout" || bf.over) return null;
  return (
    <>
      <div className={`bfd-scrim ${open ? "is-on" : ""}`} onClick={close} aria-hidden="true" />
      <button ref={tab} type="button" onClick={() => { setOpen(true); setSeen(true); }} aria-expanded={open} aria-controls="bfd-panel" className={`bfd-tab ${shown && !open ? "is-on" : ""}`}>
        <span aria-hidden="true" className="bfd-mark">
          <GiftGlyph />
        </span>
        <span className="bfd-label">
          {sale.hello}
        </span>
        <span aria-hidden="true" className="bfd-spark">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small drawn firework */}
          <img src={withBase(NEW_YEAR_PICTURES.gold)} width={820} height={820} alt="" decoding="async" />
        </span>
        <span className="bfd-badge">{sale.badge}</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 15 6-6 6 6" />
        </svg>
      </button>
      <section id="bfd-panel" role="dialog" aria-modal="false" aria-label={name} className={`bfd-panel ${open ? "is-open" : ""}`} inert={!open}>
        <span aria-hidden="true" className="bfd-tape" />
        {/* the New Year sky: two fireworks that open once with the panel */}
        {seen && (
          <span aria-hidden="true" className="bfd-sky">
            {/* eslint-disable-next-line @next/next/no-img-element -- a drawn firework */}
            <img src={withBase(NEW_YEAR_PICTURES.gold)} width={820} height={820} alt="" decoding="async" className="is-gold" />
            {/* eslint-disable-next-line @next/next/no-img-element -- a drawn firework */}
            <img src={withBase(NEW_YEAR_PICTURES.blue)} width={560} height={560} alt="" decoding="async" className="is-blue" />
          </span>
        )}
        <button type="button" onClick={close} aria-label={`Close the ${name} panel`} className="bfd-close">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div className="mx-auto grid max-w-[1180px] gap-7 px-[var(--gx)] relative pt-9 pb-[calc(24px+env(safe-area-inset-bottom))] lg:grid-cols-[minmax(0,1fr)_minmax(0,470px)] lg:items-center lg:gap-14 lg:pt-12 lg:pb-11">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-1.5 font-inter text-[12px] font-semibold tracking-[.16em] text-white/85 uppercase">
              <i aria-hidden="true" className="bfd-dot" />
              {name} · {sale.when}
            </p>
            {/* the gift is the headline (user, 2026-12-24): the figure large in gold, what it is in one line */}
            <h2 className="bfd-h font-aeonik">
              <b className="bfd-512">$512</b> <span className="tt-strong">free gift</span>
            </h2>
            <p className="bfd-with font-aeonik">included with selected January Edit packages</p>
            <ul role="list" className="bfd-gifts">
              <li><b>1 ×</b><span>Exosome clinic treatment</span><s>$399</s></li>
              <li><b>1 ×</b><span>Crystal Fiber Mask</span><s>$65</s></li>
              <li><b>2 ×</b><span>Oxybiome makeup removers</span><s>$48</s></li>
            </ul>
            <p className="bfd-off font-aeonik">+ {sale.off} <span>on {sale.offOn}</span></p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a href={withBase(pagePath(sale.page))} className="btn bfd-cta max-sm:w-full">
                See the January deals
              </a>
            </div>
          </div>
          {/* the sale's film on a card (user, 2027-01-01), or, for a sale without one, its second offer in large type;
              under it the countdown, or, while the sale has no last day, one line that says so ("from January 1,
              limited time") */}
          <div className="bfd-card">
            {sale.film ? <DockFilm film={sale.film} name={name} open={open} seen={seen} /> : <a href={withBase(pagePath(sale.page))} className="bfd-deal" aria-label={`${name}: ${sale.off} on ${sale.offOn}. See the offer`} tabIndex={-1}>
              <span className="bfd-deal-tag">{name}</span>
              <span className="bfd-deal-big font-aeonik">
                Buy 1 <span className="tt-strong">get 1 free</span>
              </span>
              <span className="bfd-deal-sub">on {sale.offOn}, plus the free $512 gift</span>
            </a>}
            <p className="mt-4 mb-3 flex items-center justify-between gap-3 font-inter text-[12px] font-semibold tracking-[.16em] text-white/65 uppercase">
              <span>{t.open && t.live ? "Limited time" : t.live ? "Offers end in" : `${name} starts in`}</span>
              <span className={t.open && t.live ? "text-white/45" : "hidden text-white/45 sm:inline"}>{t.open && t.live ? sale.when.replace(/, limited time$/, "") : t.live ? BF_SALE.ends : sale.when}</span>
            </p>
            {!(t.open && t.live) && <BfTimer t={t} size="md" />}
          </div>
        </div>
      </section>
    </>
  );
}
