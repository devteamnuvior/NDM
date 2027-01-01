import { FactIcon, type FactIconName } from "@/components/treatment/icons";
import { TX_WRAP, TxHead } from "@/components/treatment/tx-head";
import { RevealSection } from "@/components/ui/reveal-section";
import { withBase } from "@/lib/base-path";
import type { TreatmentPage } from "@/types/treatment";

/** Pre and post care: two matching cards with a numbered checklist each; with `care.photos`, a photo across the top of each that fades into the card. */
export function TxCare({ care: c, number }: { care: TreatmentPage["care"]; number: string }) {
  const cards: [title: string, sub: string, items: string[], icon: FactIconName][] = [
    ["Before your visit", "Getting ready", c.before, "cal"],
    ["After your visit", "While the area settles", c.after, "leaf"],
  ];
  return (
    <RevealSection id="care" aria-labelledby="care-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <TxHead number={number} tag="Pre & post care" headingId="care-title" lead={c.lead} strong={c.strong} text={c.text} />
      <div className={`${TX_WRAP} mt-[clamp(32px,4vw,52px)] grid gap-3 md:grid-cols-2 md:gap-4`}>
        {cards.map(([title, sub, items, icon], i) => {
          const ph = c.photos?.[i];
          return (
            <article key={title} className="rv tx-care-card group flex flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_24px_50px_-42px_rgba(27,36,43,.4)] ring-1 ring-ndm-ink/[.06]" style={{ transitionDelay: `${0.06 * i}s` }}>
              {ph && (
                <div className="relative h-[190px] overflow-hidden md:h-[220px]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a file under /assets, as in the prototype */}
                  <img src={withBase(ph.src)} alt="" loading="lazy" decoding="async" className="tx-care-pic absolute inset-0 h-full w-full object-cover" style={{ objectPosition: ph.pos }} />
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-t/srgb from-white to-transparent" />
                </div>
              )}
              <div className={`relative flex-1 px-6 pb-6 md:px-8 md:pb-8 ${ph ? "-mt-9" : "pt-6 md:pt-8"}`}>
                <div className="flex items-end gap-3.5">
                  <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-[16px] bg-linear-to-br/srgb from-[var(--site-sky)] to-ndm-deep text-white shadow-[0_14px_26px_-14px_rgb(var(--site-blue-rgb)/.9)] ring-4 ring-white">
                    <FactIcon name={icon} size={24} />
                  </span>
                  <span className="pb-0.5">
                    <span className="block font-inter text-[12px] font-semibold tracking-[.14em] text-ndm-deep uppercase">{sub}</span>
                    <span className="mt-1 block font-aeonik text-[clamp(24px,2.2vw,30px)] leading-[1.1] tracking-[-0.015em] text-ndm-ink">{title}</span>
                  </span>
                </div>
                <ol className="mt-6" role="list">
                  {items.map((x, k) => (
                    <li key={x} className="flex items-start gap-3.5 border-t border-ndm-ink/[.07] py-3.5 font-inter text-[15.5px] leading-[1.55] text-ndm-ink/90 first:border-0 first:pt-1">
                      <span aria-hidden="true" className="mt-[1px] grid size-6 shrink-0 place-items-center rounded-full bg-ndm-blue/10 font-inter text-[12px] font-semibold text-ndm-deep tabular-nums">
                        {k + 1}
                      </span>
                      {x}
                    </li>
                  ))}
                </ol>
              </div>
            </article>
          );
        })}
      </div>
    </RevealSection>
  );
}
