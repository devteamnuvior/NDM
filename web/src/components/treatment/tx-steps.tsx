"use client";

import { useRef, type CSSProperties } from "react";
import { TX_WRAP, TxHead } from "@/components/treatment/tx-head";
import { useInView } from "@/hooks/use-in-view";
import { useReveal } from "@/hooks/use-reveal";
import type { TreatmentPage } from "@/types/treatment";
import { withBase } from "@/lib/base-path";

/**
 * How it works: four steps joined by a line that draws itself as the row scrolls into view. With `steps.photo` the steps stack on
 * the left, joined by a line down their numbers, beside a photo on the right (an empty `src` keeps a frame in its place).
 */
export function TxSteps({ steps: t, number }: { steps: TreatmentPage["steps"]; number: string }) {
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  useReveal(section);
  const on = useInView(list, 0.3);
  if (t.photo)
    return (
      <section ref={section} id="how" aria-labelledby="steps-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
        <TxHead number={number} tag={t.tag} headingId="steps-title" lead={t.lead} strong={t.strong} text={t.text} />
        <div className={`${TX_WRAP} mt-[clamp(32px,4vw,52px)] grid gap-3 lg:grid-cols-2 lg:gap-5`}>
          <ol ref={list} className={`tx-steps grid gap-3 ${on ? "in" : ""}`} role="list">
            {t.items.map(([h, d], i) => (
              <li key={h} className="tx-step relative grid grid-cols-[36px_minmax(0,1fr)] gap-4 rounded-[22px] bg-white p-5 ring-1 ring-ndm-ink/[.06]" style={{ "--d": `${(i * 0.12).toFixed(2)}s` } as CSSProperties}>
                <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-ndm-deep font-inter text-[13px] font-semibold text-white">
                  {i + 1}
                </span>
                <span aria-hidden="true" className="tx-vline absolute top-[62px] -bottom-[26px] left-[37.5px] z-[1] w-px bg-ndm-ink/10">
                  <i className="block h-full w-px origin-top bg-ndm-deep" />
                </span>
                <span>
                  <h3 className="font-aeonik text-[21px] leading-[1.2] font-normal tracking-[-0.01em] text-ndm-ink">{h}</h3>
                  <p className="mt-1.5 font-inter text-[15px] leading-[1.6] text-ndm-ink/75">{d}</p>
                </span>
              </li>
            ))}
          </ol>
          <figure className="rv relative aspect-[4/3] min-h-[260px] overflow-hidden rounded-[26px] bg-ndm-mist ring-1 ring-ndm-ink/[.06] lg:aspect-auto lg:min-h-0" style={{ transitionDelay: ".12s" }}>
            {t.photo.src ? (
              /* eslint-disable-next-line @next/next/no-img-element -- a file under /assets, as in the prototype */
              <img src={withBase(t.photo.src)} alt={t.photo.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={t.photo.pos ? { objectPosition: t.photo.pos } : undefined} />
            ) : (
              <span className="tx-photo-slot absolute inset-0 grid place-items-center">
                <span className="font-inter text-[14px] font-medium text-ndm-muted">Photo coming soon</span>
              </span>
            )}
          </figure>
        </div>
      </section>
    );
  return (
    <section ref={section} id="how" aria-labelledby="steps-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <TxHead number={number} tag={t.tag} headingId="steps-title" lead={t.lead} strong={t.strong} text={t.text} />
      <ol ref={list} className={`tx-steps ${TX_WRAP} mt-[clamp(32px,4vw,52px)] grid gap-3 sm:grid-cols-2 lg:grid-cols-4 ${on ? "in" : ""}`} role="list">
        {t.items.map(([h, d], i) => (
          <li key={h} className="tx-step relative rounded-[22px] bg-white p-5 ring-1 ring-ndm-ink/[.06] md:p-6" style={{ "--d": `${(i * 0.12).toFixed(2)}s` } as CSSProperties}>
            <span className="flex items-center gap-3">
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-ndm-deep font-inter text-[13px] font-semibold text-white">
                {i + 1}
              </span>
              <span aria-hidden="true" className="tx-line h-px flex-1 bg-ndm-ink/10">
                <i className="block h-px origin-left bg-ndm-deep" />
              </span>
            </span>
            <h3 className="mt-5 font-aeonik text-[21px] leading-[1.2] font-normal tracking-[-0.01em] text-ndm-ink">{h}</h3>
            <p className="mt-2 font-inter text-[15px] leading-[1.6] text-ndm-ink/75">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
