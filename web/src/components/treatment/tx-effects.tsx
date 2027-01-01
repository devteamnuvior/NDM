import { IconInfoSmall, IconTick } from "@/components/treatment/icons";
import { TX_WRAP, TxHead } from "@/components/treatment/tx-head";
import { IconPhone } from "@/components/ui/icons";
import { RevealSection } from "@/components/ui/reveal-section";
import { CLINICS } from "@/config/site";
import { withBase } from "@/lib/base-path";
import { tel } from "@/lib/routes";
import type { TreatmentPage } from "@/types/treatment";

/* Downtown first, as in the prototype */
const CALLS = [...CLINICS].reverse();

/** Side effects: what is normal and when to call, two numbered cards, then both clinics' phone numbers. */
export function TxEffects({ effects: t, number }: { effects: NonNullable<TreatmentPage["effects"]>; number: string }) {
  return (
    <RevealSection id="effects" aria-labelledby="effects-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <TxHead number={number} tag={t.tag} headingId="effects-title" lead={t.lead} strong={t.strong} text={t.text} />
      <div className={`${TX_WRAP} mt-[clamp(32px,4vw,52px)] grid gap-3 md:grid-cols-2 md:gap-4`}>
        {t.cards.map(([h, items, note], i) => (
          <div key={h} className={`rv flex flex-col rounded-[24px] p-6 md:p-8 ${i ? "bg-[#FFF6EA] ring-1 ring-[var(--site-gold)]/25" : "bg-white shadow-[0_24px_50px_-42px_rgba(27,36,43,.4)] ring-1 ring-ndm-ink/[.06]"}`} style={{ transitionDelay: `${0.06 * i}s` }}>
            <p className="flex items-center gap-3">
              <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full font-inter text-[13px] font-semibold tabular-nums ${i ? "bg-[var(--site-gold)] text-white" : "bg-ndm-deep text-white"}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-aeonik text-[23px] leading-[1.15] tracking-[-0.01em] text-ndm-ink">{h}</span>
            </p>
            <ul className="mt-5 grid flex-1 content-start gap-3" role="list">
              {items.map((x) => (
                <li key={x} className="flex items-start gap-3 font-inter text-[15.5px] leading-[1.55] text-ndm-ink/90">
                  <span aria-hidden="true" className={`mt-[2px] grid size-6 shrink-0 place-items-center rounded-full ${i ? "bg-[#FFE7C2] text-[#8A5A12]" : "bg-ndm-blue/10 text-ndm-deep"}`}>
                    {i ? <IconInfoSmall size={13} /> : <IconTick size={11} />}
                  </span>
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-ndm-ink/[.08] pt-5 font-inter text-[14px] leading-[1.6] text-ndm-muted">{note}</p>
          </div>
        ))}
      </div>
      <div className={`${TX_WRAP} mt-6 flex flex-wrap justify-center gap-2.5`}>
        {CALLS.map((c) => (
          <a key={c.id} href={withBase(tel(c.phone))} aria-label={`Call the ${c.name} clinic at ${c.phone}`} className="btn btn-buy h-11 gap-2 px-5 text-[14px]">
            <IconPhone className="shrink-0" />
            {c.name} {c.phone}
          </a>
        ))}
      </div>
    </RevealSection>
  );
}
