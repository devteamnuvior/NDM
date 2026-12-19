import { IconTick } from "@/components/treatment/icons";
import { TX_WRAP, TxHead } from "@/components/treatment/tx-head";
import { RevealSection } from "@/components/ui/reveal-section";
import { withBase } from "@/lib/base-path";
import type { TxAboutContent } from "@/types/treatment";

function Pic({ ph, k }: { ph: TxAboutContent["pics"][number]; k: number }) {
  return (
    <figure className="rv relative m-0 min-h-[300px] overflow-hidden rounded-[24px] bg-ndm-mist ring-1 ring-ndm-ink/[.06] sm:min-h-[380px] lg:min-h-0" style={{ transitionDelay: ".04s" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a file under /assets, as in the prototype */}
      <img src={withBase(ph.src)} alt={ph.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <figcaption className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 font-inter text-[12px] font-semibold text-ndm-ink backdrop-blur-[6px]">
        <span className="text-ndm-deep tabular-nums">0{k}</span>
        {ph.tag}
      </figcaption>
    </figure>
  );
}

/** About Aptos: the one-line answer and the plain explanation on a white card, what makes Aptos different on the Aptos purple card, each beside a photo on opposite sides. */
export function TxAbout({ about: t, number }: { about: TxAboutContent; number: string }) {
  return (
    <RevealSection id="about" aria-labelledby="about-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <TxHead number={number} tag={t.tag} headingId="about-title" lead={t.lead} strong={t.strong} />
      <div className={`${TX_WRAP} mt-[clamp(32px,4vw,52px)] grid gap-3 lg:gap-4`}>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-4">
          {t.pics[0] && <Pic ph={t.pics[0]} k={1} />}
          <div className="rv rounded-[24px] bg-white p-6 shadow-[0_24px_50px_-42px_rgba(27,36,43,.4)] ring-1 ring-ndm-ink/[.06] md:p-8" style={{ transitionDelay: ".08s" }}>
            <p className="font-inter text-[12.5px] font-semibold tracking-[.14em] text-ndm-deep uppercase">In a sentence</p>
            <p className="mt-3 font-aeonik text-[clamp(22px,2vw,28px)] leading-[1.25] tracking-[-0.01em] text-ndm-ink">{t.sentence}</p>
            <div className="mt-6 border-t border-ndm-ink/[.07] pt-6">
              {t.body.map((x) => (
                <p key={x} className="font-inter text-[16px] leading-[1.7] text-ndm-ink/85 [&+p]:mt-4">
                  {x}
                </p>
              ))}
            </div>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)] lg:gap-4">
          <div className="rv tx-lasts relative order-2 overflow-hidden rounded-[24px] p-6 text-white md:p-8 lg:order-1" style={{ transitionDelay: ".08s" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small SVG logo */}
            <img src={withBase("/assets/aptos/aptos-logo-white.svg")} alt="APTOS" width="106" height="23" className="h-[18px] w-auto opacity-95 md:h-[22px]" />
            <h3 className="mt-6 font-aeonik text-[clamp(24px,2.2vw,30px)] leading-[1.15] font-normal tracking-[-0.02em]">What makes Aptos different</h3>
            <p className="mt-3 font-inter text-[15.5px] leading-[1.65] text-white/85">{t.diff}</p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2" role="list">
              {t.checks.map((x) => (
                <li key={x} className="flex items-start gap-2.5 font-inter text-[14.5px] leading-[1.5] text-white/90">
                  <span aria-hidden="true" className="mt-[2px] grid size-[18px] shrink-0 place-items-center rounded-full bg-[#C9C2F4] text-[#352862]">
                    <IconTick size={10} />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="order-1 grid lg:order-2">{t.pics[1] && <Pic ph={t.pics[1]} k={2} />}</div>
        </div>
      </div>
    </RevealSection>
  );
}
