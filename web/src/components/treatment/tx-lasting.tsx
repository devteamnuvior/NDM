"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TX_WRAP } from "@/components/treatment/tx-head";
import { useInView } from "@/hooks/use-in-view";
import { useOnScroll } from "@/hooks/use-on-scroll";
import { useReveal } from "@/hooks/use-reveal";
import type { TreatmentPage } from "@/types/treatment";
import { withBase } from "@/lib/base-path";

/* the capsules of the first six months: where each one sits and how large it is */
const TOPS = [28, 62, 40, 70, 22, 55, 35, 66, 30, 48, 72, 26];
const SIZES = [10, 6, 12, 8, 11, 5, 9, 12, 6, 10, 7, 9];

/**
 * The lifeline of the card (user, 2026-11-17): a counter climbs to the card's own number of months, the lift line
 * runs from day 0 to that month with a mark at every quarter, and the HA capsules drift only over the first six
 * months, where the hyaluronic acid is released. Decorative: the card's words say the same.
 */
function TxLifeline({ months, run }: { months: number; run: boolean }) {
  /* the server and the first paint show the full number; the count starts once the card is in view */
  const [n, setN] = useState(months);
  useEffect(() => {
    if (!run || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let t0 = 0;
    const tick = (t: number) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / 2600);
      setN(Math.round(months * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, months]);
  const marks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(months * f));
  const ha = Math.min(1, 6 / months);
  return (
    <div aria-hidden="true" className={`tx-life ${run ? "in" : ""}`}>
      <p className="flex items-end gap-3">
        <span className="tx-life-num font-aeonik leading-[.8] tracking-[-0.04em] tabular-nums">{n}</span>
        <span className="pb-1 font-inter text-[14px] leading-[1.35] text-white/75">
          months a lift
          <br />
          may last
        </span>
      </p>
      <div className="tx-thread relative mt-7 h-[96px]">
        <span className="tx-life-ha absolute top-[10%] bottom-[10%] left-0 rounded-[14px]" style={{ width: `${ha * 100}%` }} />
        <span className="tx-life-base absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full" />
        <span className="tx-thread-line tx-life-fill absolute top-1/2 left-0 h-[3px] -translate-y-1/2 rounded-full" />
        {TOPS.map((top, i) => (
          <i key={i} className="tx-bub absolute rounded-full" style={{ left: `${((i * 0.08 + 0.02) * ha * 100).toFixed(1)}%`, top: `${top}%`, width: `${SIZES[i]}px`, "--d": `${(i * 0.18).toFixed(2)}s` } as CSSProperties} />
        ))}
        {marks.map((m, i) => (
          <span key={i} className={`tx-life-mark absolute top-1/2 ${i === 4 ? "is-end" : ""}`} style={{ left: `${i * 25}%`, "--d": `${(i * 0.62).toFixed(2)}s` } as CSSProperties} />
        ))}
      </div>
      <div className="relative mt-2 h-4 font-inter text-[11.5px] tracking-[.12em] text-white/60 uppercase">
        {marks.map((m, i) => (
          <span key={i} className={`absolute top-0 whitespace-nowrap ${i === 0 ? "" : i === 4 ? "-translate-x-full text-white" : "-translate-x-1/2"}`} style={{ left: `${i * 25}%` }}>
            {i === 0 ? "Day 0" : i === 4 ? `${m} months` : m}
          </span>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-inter text-[13px] text-white/75">
        <span className="inline-flex items-center gap-2">
          <i className="tx-life-key is-ha" />
          HA released, first 6 months
        </span>
        <span className="inline-flex items-center gap-2">
          <i className="tx-life-key" />
          Lift held by your own collagen
        </span>
      </div>
    </div>
  );
}

/** How long it lasts: one wide purple card with the lifeline of the months beside its words; with `duration.bleed`, a full-width band that opens on scroll. */
export function TxLasting({ duration: d, number }: { duration: TreatmentPage["duration"]; number: string }) {
  const section = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  useReveal(section);
  const run = useInView(box);
  /* the card's own number ("24", "Up to 24"): the line runs to it */
  const lifeMonths = parseInt(String(d.stat).replace(/[^0-9]/g, ""), 10) || 24;
  /* duration.bleed: the band starts at the content width with round corners and opens to both sides, to the full width, as it
     scrolls up into view (--k from 0 to 1 sets the clip) */
  useOnScroll(() => {
    const el = band.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.style.setProperty("--k", reduced ? "1" : Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.7))).toFixed(3));
  });
  const head = (
    <>
      <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-inter text-[13px] font-medium">
        <span className="text-[#C9C2F4] tabular-nums">{number}</span>How long it lasts
      </p>
      <h2 id="duration-title" className={`mt-5 font-aeonik leading-[1.05] font-normal tracking-[-0.03em] ${d.bleed ? "text-[clamp(34px,4.2vw,60px)]" : "text-[clamp(30px,3vw,44px)]"}`}>
        {d.lead}
        <br />
        <span className="tt-strong text-[#C9C2F4]">{d.strong}</span>
      </h2>
      <p className={`mt-5 font-inter leading-[1.7] text-white/80 ${d.bleed ? "max-w-[48ch] text-[17px]" : "max-w-[52ch] text-[16px]"}`}>{d.text}</p>
    </>
  );
  if (d.bleed)
    return (
      <section ref={section} aria-labelledby="duration-title" className="relative z-10 bg-ndm-paper py-[clamp(24px,3vw,40px)]">
        <div ref={band} id="duration" data-nav="dark" className="tx-bleed tx-lasts relative scroll-mt-[170px] overflow-hidden text-white">
          <svg aria-hidden="true" className="tx-bleed-lines" viewBox="0 0 1440 900" preserveAspectRatio="none">
            <path d="M-40,620 C380,420 820,820 1480,480" />
            <path d="M-40,210 C420,80 980,460 1480,230" />
            <path d="M-40,420 C460,280 900,640 1480,370" />
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element -- the NAMICA sphere, a file under /assets */}
          {d.sphere && <img src={withBase(d.sphere)} alt="" aria-hidden="true" className="tx-bleed-sphere pointer-events-none absolute" />}
          <div ref={box} className="relative mx-auto w-full max-w-[1180px] px-[clamp(24px,4vw,56px)] py-[clamp(88px,10vw,150px)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- small SVG logo */}
            {d.logo && <img src={withBase(d.logo)} alt={d.logoAlt} width="106" height="23" className="mb-8 h-[18px] w-auto opacity-95 md:h-[22px]" />}
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
              <div>{head}</div>
              <TxLifeline months={lifeMonths} run={run} />
            </div>
            {d.facts && (
              <ul role="list" className="mt-[clamp(48px,6vw,80px)] grid gap-3 sm:grid-cols-3 sm:gap-4">
                {d.facts.map(([v, k], i) => (
                  <li key={k} className="tx-bleed-fact rounded-[20px] p-5 md:p-6" style={{ transitionDelay: `${0.08 * i}s` }}>
                    <span className="block font-aeonik text-[clamp(30px,3vw,42px)] leading-none tracking-[-0.03em] text-white">{v}</span>
                    <span className="mt-2 block font-inter text-[14px] leading-[1.5] text-white/70">{k}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 font-inter text-[12.5px] leading-[1.55] text-white/55">{d.note}</p>
          </div>
        </div>
      </section>
    );
  return (
    <section ref={section} aria-labelledby="duration-title" className="relative z-10 bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <div ref={box} className={TX_WRAP}>
        <article id="duration" className="rv tx-lasts relative grid scroll-mt-[170px] gap-8 overflow-hidden rounded-[26px] p-6 text-white md:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
          {/* eslint-disable-next-line @next/next/no-img-element -- small SVG logo */}
          <img src={withBase(d.logo)} alt={d.logoAlt} width="106" height="23" className="absolute top-7 right-6 h-[18px] w-auto opacity-95 md:top-11 md:right-10 md:h-[24px]" />
          <div>
            {head}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-6">
              <p className="flex items-baseline gap-2">
                <span className="font-aeonik text-[clamp(28px,2.4vw,36px)] leading-none tracking-[-0.03em]">{d.stat}</span>
                <span className="font-inter text-[15px] text-white/75">{d.unit}</span>
              </p>
              <p className="max-w-[40ch] font-inter text-[13.5px] leading-[1.5] text-white/70">
                <span className="block text-white/90">{d.label}</span>
                {d.note}
              </p>
            </div>
          </div>
          <TxLifeline months={lifeMonths} run={run} />
        </article>
      </div>
    </section>
  );
}
