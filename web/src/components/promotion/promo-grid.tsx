"use client";

import { useEffect, useRef, useState } from "react";
import { IconHalfProvider, OfferTag, SaleNameProvider, useSaleTags } from "@/components/pricing/sale-tags";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TwoTone } from "@/components/ui/two-tone";
import { FINANCING_URL } from "@/config/specials";
import { useReveal } from "@/hooks/use-reveal";
import { scrollToY } from "@/lib/smooth-scroll";
import { withBase } from "@/lib/base-path";
import { money } from "@/lib/cart";
import type { PromoCard, PromoSection } from "@/lib/promo-sections";
import { GiftTag, useBoxingLive } from "@/components/pricing/gift-tag";

/** One treatment: its photo with the year's seal, its category, its offer beside the gift as on the Pricing page, and its price. */
function PromoCardItem({ card: c }: { card: PromoCard }) {
  const live = useBoxingLive();
  const sale = useSaleTags();
  /* the seal stands only on what is on offer */
  const seal = live && (!!c.offer || c.gift || c.was > 0);
  return (
    <li className="min-w-0">
      <article className="pmx promo-card group">
        <div className="pmx-photo">
          {/* eslint-disable-next-line @next/next/no-img-element -- the treatment's product image from WooCommerce in WordPress's own sizes, else the site's own photo, already sized */}
          <img src={withBase(c.photo)} srcSet={c.photoSet || undefined} sizes={c.photoSet ? "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" : undefined} alt="" loading="lazy" decoding="async" />
          {seal && (
            <span className="pmx-seal" aria-label="2027 sale">
              <b aria-hidden="true">2027</b>
              <i aria-hidden="true">Sale</i>
            </span>
          )}
        </div>
        <div className="pmx-body">
          <p className="pmx-cat">{c.category}</p>
          <h4 className="pmx-name font-aeonik">{c.name}</h4>
          {c.text && <p className="pmx-text">{c.text}</p>}
          <p className="pmx-tags">
            <OfferTag offer={c.offer} badge={c.badge} coded={c.coded} small />
            {c.gift && <GiftTag where={`selected ${c.name} packages`} still />}
          </p>
          <div className="pmx-foot">
            <p className="pmx-price">
              <span>From</span>
              {!!sale && c.was > 0 && (
                <s>
                  <span className="sr-only">Regular price </span>
                  {money(c.was)}
                </s>
              )}
              <b className="font-aeonik">{money(c.from)}</b>
              {c.unit && <small>{c.unit}</small>}
            </p>
            <Button href={c.href} v="ink" sm className="btn-buy" aria-label={`Buy ${c.name}`}>
              Buy now
            </Button>
          </div>
        </div>
      </article>
    </li>
  );
}

/**
 * All current offers (user, 2027-01-01): every treatment of the price list in clear groups, four cards to a row, with a
 * button for each group.
 */
export function PromoGrid({ sections }: { sections: PromoSection[] }) {
  const section = useRef<HTMLElement>(null);
  useReveal(section);
  const [pick, setPick] = useState("all");
  /* blue and gold cards on the sale's days (styles/sale-bf.css) */
  const boxing = useBoxingLive();

  /* A visit to "#offers" (the wheel's button from another page, a link in a message): the offers arrive
     after the page's first paint, in place of a loading note, so the browser's own jump lands on whatever was
     there then. Once the section is in the page it is brought to the top itself, and once more after the
     photos above it have taken their size; a visitor who has already scrolled is left where they are. */
  useEffect(() => {
    if (window.location.hash !== "#offers") return;
    let moved = false;
    const stop = () => {
      moved = true;
    };
    const align = () => {
      const head = section.current?.querySelector<HTMLElement>("#offers");
      if (!head || moved) return;
      scrollToY(Math.max(0, head.getBoundingClientRect().top + window.scrollY - 190), true);
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("keydown", stop);
    const frame = requestAnimationFrame(align);
    const timers = [400, 1200, 2500].map((ms) => setTimeout(align, ms));
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stop);
    };
  }, []);
  const list = sections.filter((s) => pick === "all" || s.id === pick);

  return (
    <SaleNameProvider shown={false}>
    <IconHalfProvider shown>
    <section ref={section} aria-labelledby="offers" className={`relative z-10 bg-ndm-paper px-[var(--gx)] py-[clamp(72px,8vw,128px)] ${boxing ? "is-boxing" : ""}`}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <Eyebrow className="rv">Promotions</Eyebrow>
          <TwoTone
            id="offers"
            /* a link to #offers lands with the tag and heading clear of the header bar */
            className="rv mt-5 scroll-mt-[190px]"
            lead={
              <>
                All current
                <br />
              </>
            }
            strong="offers"
            style={{ transitionDelay: ".06s" }}
          />
        </div>
        <div className="lg:justify-self-end">
          <p className="rv max-w-[44ch] font-inter text-[16px] leading-[1.6] text-ndm-muted" style={{ transitionDelay: ".1s" }}>
            Professional service, exclusive pricing, and financing that fits your lifestyle.
          </p>
          <div className="rv mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter offers" style={{ transitionDelay: ".14s" }}>
            {[{ id: "all", name: "All" }, ...sections].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPick(f.id)}
                aria-pressed={pick === f.id}
                className={`h-9 rounded-full border px-4 font-inter text-[13.5px] transition-colors ${pick === f.id ? "border-ndm-deep bg-ndm-deep text-white" : "border-ndm-ink/15 text-ndm-ink hover:border-ndm-ink"}`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      {list.map((group) => (
        <section key={group.id} aria-labelledby={`promo-${group.id}`} className="pmx-group">
          <h3 id={`promo-${group.id}`} className="pmx-title font-aeonik">
            {group.name}
            <span>
              {group.cards.length} {group.cards.length === 1 ? "treatment" : "treatments"}
            </span>
          </h3>
          <ul role="list" className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {group.cards.map((c) => (
              <PromoCardItem key={c.id} card={c} />
            ))}
          </ul>
        </section>
      ))}
      <p className="rv mt-10 flex flex-col items-center justify-center gap-3 text-center font-inter text-[13px] tracking-[.16em] text-ndm-muted uppercase">
        Save on cosmetic treatment{" "}
        <span className="tracking-normal normal-case">
          <Button href={FINANCING_URL} v="line" sm>
            Apply for financing now
          </Button>
        </span>
      </p>
    </section>
    </IconHalfProvider>
    </SaleNameProvider>
  );
}
