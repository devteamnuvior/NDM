import type { CSSProperties } from "react";
import { TX_WRAP, TxTag } from "@/components/treatment/tx-head";
import { RevealSection } from "@/components/ui/reveal-section";
import { TwoTone } from "@/components/ui/two-tone";
import { withBase } from "@/lib/base-path";
import type { TxCentreContent } from "@/types/treatment";

/** Training centre: the heading beside its words, then a horizontal collage of photos (tiles on a 12 by 8 grid on wide screens, two columns on phones). */
export function TxCentre({ centre: t, number }: { centre: TxCentreContent; number: string }) {
  return (
    <RevealSection id="centre" aria-labelledby="centre-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <div className={`${TX_WRAP} grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-14`}>
        <div>
          <TxTag number={number}>{t.tag}</TxTag>
          <TwoTone
            id="centre-title"
            className="rv mt-5"
            size="text-[clamp(32px,3.4vw,50px)]"
            lead={
              <>
                {t.lead}
                <br />
              </>
            }
            strong={t.strong}
            style={{ transitionDelay: ".06s" }}
          />
        </div>
        <div>
          {t.text.map((x) => (
            <p key={x} className="rv max-w-[56ch] font-inter text-[16px] leading-[1.7] text-ndm-ink/80 [&+p]:mt-3" style={{ transitionDelay: ".1s" }}>
              {x}
            </p>
          ))}
          <p className="rv mt-5 flex flex-wrap items-center gap-x-5 gap-y-3" style={{ transitionDelay: ".12s" }}>
            <a href={t.link[1]} target="_blank" rel="noopener" className="btn btn-line h-11 px-5 text-[14px]">
              {t.link[0]}
              <span className="sr-only"> (opens nuvior.com in a new tab)</span>
            </a>
            <span className="font-inter text-[13px] text-ndm-muted">{t.foot}</span>
          </p>
        </div>
      </div>
      <ul role="list" aria-label="Aptos training at NewDermaMed" className={`${TX_WRAP} ct-grid mt-[clamp(32px,4vw,56px)]`}>
        {t.photos.map((ph, i) => (
          <li
            key={ph.src}
            className={`rv ct-tile relative overflow-hidden rounded-[18px] bg-ndm-mist ring-1 ring-ndm-ink/[.06] ${ph.main ? "is-main" : ""} ${ph.wide ? "max-lg:hidden" : ""}`}
            style={{ "--c": ph.pos[0], "--cs": ph.pos[1], "--r": ph.pos[2], "--rs": ph.pos[3], transitionDelay: `${0.05 * i}s` } as CSSProperties}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a file under /assets, as in the prototype */}
            <img src={withBase(ph.src)} alt={ph.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: ph.fit }} />
          </li>
        ))}
      </ul>
    </RevealSection>
  );
}
