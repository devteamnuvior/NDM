/* eslint-disable @next/next/no-img-element -- photos through the site's own optimizer helper, like the treatments hub */
import type { ReactNode } from "react";
import { GuideJump } from "@/components/guide/guide-jump";
import { GuideMore } from "@/components/guide/guide-more";
import { Saying } from "@/components/home/saying";
import { Team } from "@/components/home/team";
import { HubNav } from "@/components/procedures/hub-nav";
import { TxVisit } from "@/components/treatment/tx-visit";
import { TxWhy } from "@/components/treatment/tx-why";
import { BaCompare } from "@/components/ui/ba-compare";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Faq } from "@/components/ui/faq";
import { IconCheckBadge } from "@/components/ui/icons";
import { RevealSection } from "@/components/ui/reveal-section";
import { SiteLink } from "@/components/ui/site-link";
import { TwoTone } from "@/components/ui/two-tone";
import { GUIDES_UPDATED } from "@/config/guides";
import { PROCEDURE_SHARED } from "@/config/procedure";
import { ACTIONS } from "@/config/routes";
import { CLINICS } from "@/config/site";
import { optimized, optimizedSrcSet } from "@/lib/optimized-image";
import { crumbLink } from "@/lib/post-links";
import { pageLink, tel } from "@/lib/routes";
import type { GuideLongSection, GuideTreatmentView, GuideView } from "@/types/guide";

const H2 = "text-[clamp(32px,3.4vw,50px)]";
const AT_CONSULTATION = "At consultation";
const LONG_TAGS: Record<GuideLongSection["id"], string> = { cost: "Cost", safety: "Safety", choose: "Choosing" };

/**
 * A category guide (/injectables, /skin, /body, /veins, /hair), the prototype's guide pages: header, section
 * bar, quick answers, every treatment of the category with its own question and facts, before and after,
 * the comparison table, cost, safety and choosing, then the sections every treatment page ends with.
 */
export function GuidePage({ view: g }: { view: GuideView }) {
  const items = g.groups.flatMap((x) => x.items);
  const long = new Map(g.sections.map((s) => [s.id, s]));
  const nav: [string, string][] = [
    ["answers", "Quick answers"],
    ["treatments", "Treatments"],
    ...(g.cases.length ? [["results", "Results"] as [string, string]] : []),
    ["compare", "Compare"],
    ...g.sections.map((s): [string, string] => [s.id, LONG_TAGS[s.id]]),
    ["visit", "Clinics"],
    ["faq", "FAQ"],
  ];
  return (
    <main id="main" data-shell="inner" data-page="guide" className="pt-[176px] xl:pt-[204px]">
      <Breadcrumb items={[["Procedures", crumbLink("Procedures")], g.label]} />
      <Hero g={g} items={items} />
      <div aria-hidden="true" className="h-[clamp(40px,5vw,72px)]" />
      <HubNav items={nav} />
      <Answers g={g} />
      <Groups g={g} />
      {g.cases.length > 0 && <Cases g={g} />}
      <Compare items={items} />
      {long.has("cost") && (
        <Long s={long.get("cost")!}>
          <Prices items={items} />
        </Long>
      )}
      {long.has("safety") && <Long s={long.get("safety")!} />}
      {long.has("choose") && <Long s={long.get("choose")!} />}
      <div aria-hidden="true" className="h-[clamp(40px,5vw,72px)]" />
      <TxWhy why={PROCEDURE_SHARED.why} number="" />
      <Team inner />
      <Saying />
      <TxVisit number="" />
      <div id="faq" aria-hidden="true" className="scroll-mt-[150px]" />
      <Faq
        items={g.faqs}
        lead={
          <>
            {g.faqHeading[0]}
            <br />
          </>
        }
        strong={g.faqHeading[1]}
        intro="What people ask us most before their first consultation."
      />
      <Consult />
    </main>
  );
}

function Section({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <RevealSection id={id} aria-labelledby={label} className="relative z-10 scroll-mt-[170px] px-[var(--tx)] pt-[clamp(72px,7vw,112px)]">
      {children}
    </RevealSection>
  );
}

function Hero({ g, items }: { g: GuideView; items: GuideTreatmentView[] }) {
  const priced = items.filter((t) => t.from).length;
  const figures: [string, string][] = [[String(items.length), "Treatments"], ...(priced ? [[String(priced), "With online prices"] as [string, string]] : []), [String(CLINICS.length), "Toronto clinics"]];
  return (
    <section aria-labelledby="g-title" className="relative px-[var(--tx)] pt-[clamp(24px,3vw,44px)]">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-[clamp(40px,5vw,88px)]">
        <div>
          <Eyebrow>{g.hero.eyebrow}</Eyebrow>
          <TwoTone
            as="h1"
            id="g-title"
            className="mt-5 max-w-[16ch]"
            size="text-[clamp(40px,5vw,70px)]"
            lead={
              <>
                {g.hero.lead}
                <br />
              </>
            }
            strong={g.hero.strong}
          />
          <p className="mt-6 max-w-[56ch] font-inter text-[clamp(16px,1.15vw,18px)] leading-[1.65] text-ndm-ink/80">{g.hero.text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button href={ACTIONS.book} v="book" hot>
              Book Free Consultation
            </Button>
            <GuideJump to="treatments" className="btn btn-line">
              <span>{`See all ${items.length} treatments`}</span>
            </GuideJump>
          </div>
          <p className="mt-6 font-inter text-[13px] text-ndm-muted">
            Updated <time dateTime={GUIDES_UPDATED.iso}>{GUIDES_UPDATED.text}</time>
          </p>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-[28px] bg-ndm-mist lg:aspect-[4/4.1]">
            <img
              src={optimized(g.photo.src, 1080)}
              srcSet={optimizedSrcSet(g.photo.src, [640, 828, 1080, 1200]) || undefined}
              sizes="(min-width: 1024px) 560px, 100vw"
              alt={g.photo.alt}
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: g.photo.pos }}
            />
          </div>
          <div className={`g-glass absolute right-4 bottom-4 left-4 grid rounded-[20px] px-2 py-4 sm:right-auto sm:left-6 sm:w-[min(420px,calc(100%-48px))] lg:-left-10 ${figures.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {figures.map(([value, label]) => (
              <p key={label} className="flex flex-col items-center border-r border-ndm-ink/10 text-center last:border-r-0">
                <span className="font-aeonik text-[clamp(26px,2.4vw,34px)] leading-none tracking-[-0.03em] text-ndm-ink tabular-nums">{value}</span>
                <span className="mt-1.5 font-inter text-[12px] text-ndm-muted">{label}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Quick answers, then the guide's contents as jump links. */
function Answers({ g }: { g: GuideView }) {
  return (
    <Section id="answers" label="g-answers">
      <Eyebrow className="rv">Quick answers</Eyebrow>
      <h2 id="g-answers" className="sr-only">
        Quick answers
      </h2>
      <div className="rv mt-6 grid gap-3 md:grid-cols-3" style={{ transitionDelay: ".06s" }}>
        {g.quick.map(([question, answer]) => (
          <article key={question} className="rounded-[22px] bg-white p-[clamp(20px,2vw,28px)] ring-1 ring-ndm-ink/[.06]">
            <h3 className="font-aeonik text-[clamp(19px,1.5vw,22px)] leading-[1.2] tracking-[-0.02em] text-ndm-ink">{question}</h3>
            <p className="mt-3 font-inter text-[14.5px] leading-[1.65] text-ndm-ink/80">{answer}</p>
          </article>
        ))}
      </div>
      <nav aria-label="In this guide" className="rv mt-[clamp(32px,3.5vw,48px)] rounded-[24px] bg-ndm-mist/70 p-[clamp(20px,2.4vw,32px)]" style={{ transitionDelay: ".1s" }}>
        <p className="font-mont text-[12px] tracking-[.16em] text-ndm-muted uppercase">In this guide</p>
        <div className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {g.groups.map((group) => (
            <div key={group.title}>
              <p className="font-aeonik text-[18px] text-ndm-ink">{group.title}</p>
              <ul className="mt-2 grid gap-1.5" role="list">
                {group.items.map((t) => (
                  <li key={t.id}>
                    <GuideJump to={t.id} className="font-inter text-[14.5px] text-ndm-deep underline-offset-4 hover:underline">
                      {t.name}
                    </GuideJump>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </Section>
  );
}

function Groups({ g }: { g: GuideView }) {
  const items = g.groups.flatMap((x) => x.items);
  return (
    <Section id="treatments" label="g-treatments">
      <Eyebrow className="rv">Treatments</Eyebrow>
      <TwoTone
        id="g-treatments"
        className="rv mt-5"
        size={H2}
        lead={
          <>
            Every option,
            <br />
          </>
        }
        strong="one by one"
        style={{ transitionDelay: ".06s" }}
      />
      {g.groups.map((group) => (
        <div key={group.title} className="mt-[clamp(40px,4.5vw,64px)]">
          <div className="rv grid gap-3 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[clamp(32px,4vw,64px)]">
            <div>
              <h2 className="font-aeonik text-[clamp(28px,2.8vw,40px)] leading-[1.1] font-normal tracking-[-0.03em] text-ndm-ink">{group.title}</h2>
              <p className="mt-3 max-w-[62ch] font-inter text-[15.5px] leading-[1.65] text-ndm-muted">{group.intro}</p>
            </div>
          </div>
          <div className="mt-6">
            {group.items.map((t) => (
              <Treatment key={t.id} t={t} n={items.indexOf(t) + 1} />
            ))}
          </div>
        </div>
      ))}
    </Section>
  );
}

function Treatment({ t, n }: { t: GuideTreatmentView; n: number }) {
  return (
    <article id={t.id} aria-labelledby={`${t.id}-q`} className="g-item grid scroll-mt-[170px] gap-6 border-t border-ndm-ink/10 py-[clamp(36px,4vw,56px)] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[clamp(32px,4vw,64px)]">
      <div className="rv min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-inter text-[13px] text-ndm-muted">
          <span className="text-ndm-deep tabular-nums">{String(n).padStart(2, "0")}</span>
          <span aria-hidden="true">·</span>
          <span>{t.name}</span>
          {t.rx && <span className="rounded-full bg-ndm-ink/[.06] px-2.5 py-0.5 text-[12px] text-ndm-ink/75">Prescription treatment</span>}
        </p>
        <h3 id={`${t.id}-q`} className="mt-3 max-w-[30ch] font-aeonik text-[clamp(26px,2.4vw,36px)] leading-[1.12] font-normal tracking-[-0.025em] text-ndm-ink">
          {t.question}
        </h3>
        <p className="g-answer mt-5 max-w-[64ch] rounded-[18px] px-5 py-4 font-inter text-[16px] leading-[1.65] text-ndm-ink">{t.answer}</p>
        <GuideMore name={t.name}>
          {t.body.map((text, i) => (
            <p key={i} className="mt-4 max-w-[66ch] font-inter text-[16px] leading-[1.75] text-ndm-ink/80">
              {text}
            </p>
          ))}
        </GuideMore>
        {t.rx && <p className="mt-4 max-w-[66ch] font-inter text-[14px] leading-[1.6] text-ndm-muted">A prescription treatment. Whether it is right for you is decided by our medical team at an in-person assessment.</p>}
      </div>
      <aside aria-label={`${t.name} at a glance`} className="rv lg:sticky lg:top-[200px] lg:self-start" style={{ transitionDelay: ".08s" }}>
        <div className="overflow-hidden rounded-[22px] bg-white ring-1 ring-ndm-ink/[.06]">
          {t.photo && (
            <span className="relative block aspect-[16/10] bg-ndm-mist">
              <img
                src={optimized(t.photo[0], 640)}
                srcSet={optimizedSrcSet(t.photo[0], [384, 640, 828]) || undefined}
                sizes="(min-width: 1024px) 340px, 100vw"
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: t.photo[1] }}
              />
            </span>
          )}
          <div className="p-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-aeonik text-[21px] leading-[1.2] tracking-[-0.02em] text-ndm-ink">{t.name}</p>
              <p className="shrink-0 font-inter text-[13.5px] font-medium text-ndm-deep">{t.from || AT_CONSULTATION}</p>
            </div>
            <dl className="mt-3 grid border-t border-ndm-ink/[.08]">
              {t.facts.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[104px_1fr] gap-3 border-b border-ndm-ink/[.08] py-2.5">
                  <dt className="font-inter text-[12.5px] text-ndm-muted">{label}</dt>
                  <dd className="font-inter text-[13.5px] leading-[1.45] text-ndm-ink/90">{value}</dd>
                </div>
              ))}
            </dl>
            {!!t.goodFor?.length && (
              <ul className="mt-4 flex flex-wrap gap-1.5" role="list" aria-label="Often considered for">
                {t.goodFor.map((x) => (
                  <li key={x} className="rounded-full bg-ndm-mist px-2.5 py-1 font-inter text-[12px] text-ndm-ink/80">
                    {x}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              {t.page ? (
                <SiteLink to={{ href: t.page, internal: true }} className="btn btn-ink btn-sm">
                  <span>{`About ${t.name}`}</span>
                </SiteLink>
              ) : (
                <Button href={ACTIONS.book} v="ink" sm>
                  Ask at your consultation
                </Button>
              )}
              {t.from && t.price && (
                <SiteLink to={{ ...pageLink("pricing"), href: `${pageLink("pricing").href}#pg-${t.price.category}-h` }} className="btn btn-line btn-sm">
                  <span>See prices</span>
                </SiteLink>
              )}
            </div>
          </div>
        </div>
      </aside>
    </article>
  );
}

/** Before and after: the gallery's own cases of this category's treatments, as sliders. */
function Cases({ g }: { g: GuideView }) {
  return (
    <Section id="results" label="g-results">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <Eyebrow className="rv">Before &amp; after</Eyebrow>
          <TwoTone
            id="g-results"
            className="rv mt-5"
            size={H2}
            lead={
              <>
                Real results,
                <br />
              </>
            }
            strong="case by case"
            style={{ transitionDelay: ".06s" }}
          />
        </div>
        <div className="rv" style={{ transitionDelay: ".1s" }}>
          <SiteLink to={pageLink("beforeAfter")} className="btn btn-line">
            <span>See all before &amp; after</span>
          </SiteLink>
        </div>
      </div>
      <ul className={`no-scrollbar rv -mx-[var(--gx)] mt-8 flex snap-x gap-4 overflow-x-auto px-[var(--gx)] pb-1 md:mx-0 md:grid ${g.cases.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"} md:gap-y-9 md:overflow-visible md:px-0`} role="list" style={{ transitionDelay: ".12s", scrollPaddingInline: "var(--gx)" }}>
        {g.cases.map((c, i) => (
          <li key={c.src} className="w-[78%] shrink-0 snap-start sm:w-[44%] md:w-auto">
            <BaCompare c={c} i={i} nudge={i < 3} />
            <p className="mt-3 font-aeonik text-[19px] leading-[1.2] tracking-[-0.01em] text-ndm-ink">{c.treat}</p>
          </li>
        ))}
      </ul>
      <p className="rv mt-5 font-inter text-[13.5px] text-ndm-muted">Before on the left or top, after on the right or below. Drag a photo to compare. Individual results may vary.</p>
    </Section>
  );
}

/** Every treatment side by side: what it is often chosen for, results, sessions and the "from" price. */
function Compare({ items }: { items: GuideTreatmentView[] }) {
  const fact = (t: GuideTreatmentView, name: RegExp) => t.facts.find(([label]) => name.test(label))?.[1] ?? "";
  return (
    <Section id="compare" label="g-compare">
      <Eyebrow className="rv">Compare</Eyebrow>
      <TwoTone
        id="g-compare"
        className="rv mt-5"
        size={H2}
        lead={
          <>
            {`All ${items.length} treatments,`}
            <br />
          </>
        }
        strong="side by side"
        style={{ transitionDelay: ".06s" }}
      />
      <div className="rv g-table no-scrollbar mt-8 overflow-x-auto rounded-[22px] bg-white ring-1 ring-ndm-ink/[.06]" style={{ transitionDelay: ".1s" }}>
        <table className="w-full min-w-[860px] border-collapse text-left font-inter text-[14px]">
          <thead>
            <tr className="bg-ndm-night text-white">
              {["Treatment", "Often considered for", "Results", "Sessions", "From"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3.5 font-medium first:sticky first:left-0 first:bg-ndm-night">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id} className="border-t border-ndm-ink/[.07] align-top">
                <th scope="row" className="sticky left-0 w-[190px] bg-white px-4 py-3.5 font-medium text-ndm-ink">
                  <GuideJump to={t.id} className="text-ndm-deep underline-offset-4 hover:underline">
                    {t.name}
                  </GuideJump>
                </th>
                <td className="px-4 py-3.5 text-ndm-ink/80">{t.rx ? "Discussed at your medical assessment" : (t.goodFor ?? []).join(", ")}</td>
                <td className="px-4 py-3.5 text-ndm-ink/80">{fact(t, /result/i)}</td>
                <td className="px-4 py-3.5 text-ndm-ink/80">{fact(t, /session/i)}</td>
                <td className="px-4 py-3.5 font-medium whitespace-nowrap text-ndm-ink">{t.from || AT_CONSULTATION}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="rv mt-3 font-inter text-[13px] text-ndm-muted">Prices are the current &quot;from&quot; prices on our price list. Results vary from person to person.</p>
    </Section>
  );
}

/** The long sections: cost, safety and choosing. */
function Long({ s, children }: { s: GuideLongSection; children?: ReactNode }) {
  return (
    <Section id={s.id} label={`${s.id}-q`}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[clamp(32px,4vw,64px)]">
        <div className="min-w-0">
          <Eyebrow className="rv">{LONG_TAGS[s.id]}</Eyebrow>
          <h2 id={`${s.id}-q`} className="rv mt-5 max-w-[24ch] font-aeonik text-[clamp(30px,3vw,44px)] leading-[1.1] font-normal tracking-[-0.03em] text-ndm-ink" style={{ transitionDelay: ".06s" }}>
            {s.question}
          </h2>
          {s.body.map((text, i) => (
            <p key={i} className="rv mt-5 max-w-[66ch] font-inter text-[16px] leading-[1.75] text-ndm-ink/80">
              {text}
            </p>
          ))}
          {s.list.length > 0 && (
            <ul className="rv mt-6 grid max-w-[66ch] gap-2.5" role="list">
              {s.list.map((x) => (
                <li key={x} className="flex items-start gap-2.5 font-inter text-[15px] leading-[1.6] text-ndm-ink/85">
                  <IconCheckBadge className="mt-[3px] shrink-0 text-ndm-deep" />
                  {x}
                </li>
              ))}
            </ul>
          )}
        </div>
        {children && (
          <div className="rv lg:sticky lg:top-[200px] lg:self-start" style={{ transitionDelay: ".1s" }}>
            {children}
          </div>
        )}
      </div>
    </Section>
  );
}

function Prices({ items }: { items: GuideTreatmentView[] }) {
  const rows = items.filter((t) => t.from);
  if (!rows.length) return null;
  return (
    <div className="rounded-[22px] bg-white p-5 ring-1 ring-ndm-ink/[.06]">
      <p className="font-aeonik text-[21px] text-ndm-ink">Current “from” prices</p>
      <dl className="mt-3 grid border-t border-ndm-ink/[.08]">
        {rows.map((t) => (
          <div key={t.id} className="flex items-baseline justify-between gap-4 border-b border-ndm-ink/[.08] py-2.5">
            <dt className="font-inter text-[14px] text-ndm-ink/85">{t.name}</dt>
            <dd className="shrink-0 font-inter text-[14px] font-medium text-ndm-ink">{t.from}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4">
        <SiteLink to={pageLink("pricing")} className="btn btn-line btn-sm">
          <span>Full price list</span>
        </SiteLink>
      </div>
    </div>
  );
}

/** The closing free consultation card. */
function Consult() {
  return (
    <RevealSection aria-labelledby="pe-book" className="relative z-10 bg-ndm-paper px-[var(--tx)] pb-[clamp(72px,8vw,120px)]">
      <div className="pe-book rv relative overflow-hidden rounded-[30px] px-[clamp(24px,4vw,64px)] py-[clamp(40px,5vw,72px)] text-white">
        <img src={optimized("/assets/hero/clinic-exterior.jpg", 1080)} alt="" loading="lazy" decoding="async" className="pe-book-img absolute inset-y-0 right-0 hidden h-full w-[52%] object-cover lg:block" />
        <div className="relative max-w-[640px]">
          <Eyebrow dark>Free consultation</Eyebrow>
          <TwoTone
            id="pe-book"
            dark
            className="mt-5"
            size="text-[clamp(32px,3.6vw,52px)]"
            lead={
              <>
                Not sure where to start?
                <br />
              </>
            }
            strong="Let us help you choose"
          />
          <p className="mt-5 max-w-[50ch] font-inter text-[16px] leading-[1.6] text-white/80">Book a free, no-obligation consultation with a VISIA® skin analysis. You leave with a clear plan, the costs and the time it may take, then decide in your own time.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={ACTIONS.book} v="book" hot>
              Book Free Consultation
            </Button>
            {CLINICS.map((c) => (
              <Button key={c.id} href={tel(c.phone)} v="glass">
                {`Call ${c.name}`}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
