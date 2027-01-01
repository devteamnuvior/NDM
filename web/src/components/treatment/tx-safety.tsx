import { IconTick } from "@/components/treatment/icons";
import { TX_WRAP, TxHead } from "@/components/treatment/tx-head";
import { RevealSection } from "@/components/ui/reveal-section";
import { NAMICA_SPHERE_SRC } from "@/config/site";
import type { TreatmentPage } from "@/types/treatment";
import { withBase } from "@/lib/base-path";
import { TX_LEAF } from "@/components/treatment/maple-leaf";

/**
 * Is it safe: the honest answer and the safeguards, beside the licensed product on its purple licence card (a large faint maple
 * leaf, thread lines, the red leaf beside the label, the product box with the NAMICA sphere). `safety.photo`: a photo first.
 */
export function TxSafety({ safety: t, number }: { safety: TreatmentPage["safety"]; number: string }) {
  return (
    <RevealSection id="safety" aria-labelledby="safety-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <TxHead number={number} tag={t.tag} headingId="safety-title" lead={t.lead} strong={t.strong} />
      <div className={`${TX_WRAP} mt-[clamp(32px,4vw,52px)] grid gap-3 ${t.photo ? "md:grid-cols-2 lg:grid-cols-[minmax(0,.72fr)_minmax(0,1.1fr)_minmax(0,.9fr)] lg:gap-4" : "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]"}`}>
        {t.photo && (
          <figure className="rv relative m-0 min-h-[320px] overflow-hidden rounded-[24px] bg-ndm-mist ring-1 ring-ndm-ink/[.06] md:min-h-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- a file under /assets, as in the prototype */}
            <img src={withBase(t.photo.src)} alt={t.photo.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
          </figure>
        )}
        <div className="rv rounded-[24px] bg-white p-6 ring-1 ring-ndm-ink/[.06] md:p-8">
          {t.text.map((x) => (
            <p key={x} className="font-inter text-[16px] leading-[1.7] text-ndm-ink/85 [&+p]:mt-4">
              {x}
            </p>
          ))}
          <p className="mt-6 font-inter text-[12.5px] font-semibold tracking-[.14em] text-ndm-deep uppercase">Our safeguards</p>
          <ul className="mt-3 grid gap-2.5" role="list">
            {t.safeguards.map((x) => (
              <li key={x} className="flex items-start gap-2.5 font-inter text-[15px] leading-[1.55] text-ndm-ink/85">
                <span aria-hidden="true" className="mt-[3px] grid size-[18px] shrink-0 place-items-center rounded-full bg-ndm-blue/10 text-ndm-deep">
                  <IconTick size={10} />
                </span>
                {x}
              </li>
            ))}
          </ul>
        </div>
        {t.product.img ? (
          <figure className={`rv tx-product tx-lic relative m-0 flex min-h-[440px] flex-col overflow-hidden rounded-[24px] p-6 text-white md:p-8 ${t.photo ? "md:col-span-2 lg:col-span-1" : ""}`} style={{ transitionDelay: ".08s" }}>
            <svg aria-hidden="true" className="tx-lic-lines" viewBox="0 0 600 700" preserveAspectRatio="none">
              <path d="M-20,470 C160,330 360,640 620,380" />
              <path d="M-20,180 C190,80 420,360 620,150" />
              <path d="M-20,320 C200,230 380,500 620,270" />
            </svg>
            <svg aria-hidden="true" className="tx-lic-wm" viewBox="-1900 -2050 3800 4120">
              <path d={TX_LEAF} />
            </svg>
            {t.licence && (
              <p className="relative inline-flex items-center gap-2 self-start rounded-full bg-white/10 px-3 py-1.5 font-inter text-[11.5px] font-semibold tracking-[.16em] uppercase ring-1 ring-white/20">
                <svg aria-hidden="true" viewBox="-1900 -2050 3800 4120" className="h-[13px] w-auto text-[#E5383B]">
                  <path d={TX_LEAF} fill="currentColor" />
                </svg>
                {t.licence.label}
              </p>
            )}
            <div className="relative my-5 grid flex-1 place-items-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- the product box, a file under /assets or served by nuvior.com */}
              <img src={withBase(t.product.img)} alt={t.product.alt} loading="lazy" className="tx-product-img w-[88%] max-w-[380px]" />
              {/* eslint-disable-next-line @next/next/no-img-element -- the NAMICA badge */}
              <img src={withBase(t.product.sphere || NAMICA_SPHERE_SRC)} alt="" aria-hidden="true" className="namica-sphere tx-lic-sphere pointer-events-none absolute" />
            </div>
            <figcaption className="relative">
              <span className="block font-inter text-[12px] tracking-[.14em] text-[#C9C2F4] uppercase">{t.product.tag}</span>
              <span className="mt-1.5 block font-aeonik text-[clamp(22px,2vw,28px)] leading-[1.15]">{t.product.name}</span>
              <span className="mt-1 block max-w-[38ch] font-inter text-[14px] leading-[1.55] text-white/80">{t.product.note}</span>
              {t.licence && (
                <span className="mt-5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-white/15 pt-4 font-inter text-[12.5px] text-white/70">
                  <span>{t.licence.sub}</span>
                  <span className="font-semibold text-white/90">{t.licence.line}</span>
                </span>
              )}
            </figcaption>
          </figure>
        ) : null}
      </div>
    </RevealSection>
  );
}
