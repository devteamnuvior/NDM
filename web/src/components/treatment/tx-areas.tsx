import { TX_WRAP, TxHead } from "@/components/treatment/tx-head";
import { RevealSection } from "@/components/ui/reveal-section";
import { withBase } from "@/lib/base-path";
import type { TreatmentPage } from "@/types/treatment";

/** Treatment areas: the clinical marking photos side by side as tall cards with their label on a soft shade; phones: two by two. */
export function TxAreas({ areas: t, number }: { areas: NonNullable<TreatmentPage["areas"]>; number: string }) {
  return (
    <RevealSection id="areas" aria-labelledby="areas-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(56px,6vw,96px)]">
      <TxHead number={number} tag={t.tag} headingId="areas-title" lead={t.lead} strong={t.strong} text={t.text} />
      <ul role="list" className={`${TX_WRAP} mt-[clamp(28px,3.6vw,48px)] grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4`}>
        {t.photos.map((ph, i) => (
          <li key={ph.src} className="rv" style={{ transitionDelay: `${0.06 * i}s` }}>
            <figure className="relative m-0 aspect-[3/4] overflow-hidden rounded-[18px] bg-[#E9EBEE] ring-1 ring-ndm-ink/[.06]">
              {/* eslint-disable-next-line @next/next/no-img-element -- a file under /assets, as in the prototype */}
              <img src={withBase(ph.src)} alt={ph.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[34%] bg-linear-to-t/srgb from-[#0B1B29]/55 to-transparent" />
              <figcaption className="absolute bottom-3 left-3.5 font-inter text-[11px] font-semibold tracking-[.16em] text-white uppercase">{ph.label}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </RevealSection>
  );
}
