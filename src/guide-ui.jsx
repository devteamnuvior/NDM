/* ---------------------------------------------------------------- category guides (user, 2026-12-18)
   One long page per Procedures menu category (injectables.html, skin.html, body.html, veins.html, hair-loss.html), in the treatments
   hub's look: header, section bar, quick answers, every treatment of the category with its own question heading and facts, a
   comparison table, cost, safety and choosing, then the shared PageEnd. Words: src/guides/<id>.json; photos, prices and page links:
   GUIDE_META, written by src/build_guides.py. A treatment's section id is its menu slug, so the menu can open it (GUIDE_OF). */
const gKey = (s) => s.toLowerCase().replace(/[®™]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
/* the section bar; Results only where the gallery has cases of this category's treatments */
const gNav = () => [['answers', 'Quick answers'], ['treatments', 'Treatments'], ...(GUIDE_META.cases.length ? [['results', 'Results']] : []), ['compare', 'Compare'], ['cost', 'Cost'], ['safety', 'Safety'], ['choose', 'Choosing'], ['visit', 'Clinics'], ['faq', 'FAQ']];
const gItems = () => G.groups.flatMap((g) => g.items);
/* the "from" price of one treatment, read from the price list; null when it is priced at the consultation */
const gPrice = (k) => { const m = GUIDE_META.price[k]; return m ? priceLabel(m[0], m[1]) : null; };
const gPriceHref = (k) => { const m = GUIDE_META.price[k]; return m ? `pricing.html#pg-${m[0]}-h` : 'pricing.html'; };
const gScroll = (id, e) => { if (e) e.preventDefault(); const el = document.getElementById(id); if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - 170); };

function GuideNav() {
  const nav = gNav();
  const [on, setOn] = useState(nav[0][0]);
  useOnScroll(() => {
    let cur = nav[0][0];
    nav.forEach(([id]) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < 240) cur = id; });
    setOn(cur);
  }, []);
  return <SubNav label="On this page" items={nav} on={on} onPick={(id, e) => gScroll(id, e)} />;
}

function GuideSection({ id, label, className = '', children }) {
  const ref = useRef(null);
  useReveal(ref);
  return <section ref={ref} id={id} aria-labelledby={label} className={`relative z-10 scroll-mt-[170px] px-[var(--tx)] pt-[clamp(72px,7vw,112px)] ${className}`}>{children}</section>;
}

function GuideHero() {
  const n = gItems().length;
  const prices = gItems().map((t) => GUIDE_META.price[gKey(t.menu)]).filter(Boolean);
  return (
    <section aria-labelledby="g-title" className="relative px-[var(--tx)] pt-[clamp(24px,3vw,44px)]">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-[clamp(40px,5vw,88px)]">
        <div>
          <Eyebrow>{G.hero.eyebrow}</Eyebrow>
          <TwoTone as="h1" id="g-title" className="mt-5 max-w-[16ch]" size="text-[clamp(40px,5vw,70px)]" lead={<>{G.hero.lead}<br /></>} strong={G.hero.strong} />
          <p className="mt-6 max-w-[56ch] font-inter text-[clamp(16px,1.15vw,18px)] leading-[1.65] text-ndm-ink/80">{G.hero.text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Btn href="#/book" v="book" hot>Book Free Consultation</Btn>
            <Btn href="#treatments" v="line" onClick={(e) => gScroll('treatments', e)}>{`See all ${n} treatments`}</Btn>
          </div>
          <p className="mt-6 font-inter text-[13px] text-ndm-muted">{`Reviewed by our medical team · Updated ${GUIDE_META.updated}`}</p>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-[28px] bg-ndm-mist lg:aspect-[4/4.1]">
            <img src={GUIDE_META.hero} alt={GUIDE_META.heroAlt} fetchpriority="high" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: GUIDE_META.heroPos || '50% 40%' }} />
          </div>
          <div className="g-glass absolute bottom-4 left-4 right-4 grid grid-cols-3 rounded-[20px] px-2 py-4 sm:left-6 sm:right-auto sm:w-[min(420px,calc(100%-48px))] lg:-left-10">
            {[[String(n), 'Treatments'], [String(prices.length), 'With online prices'], ['2', 'Toronto clinics']].map(([v, l]) => (
              <p key={l} className="flex flex-col items-center border-r border-ndm-ink/10 text-center last:border-r-0">
                <span className="font-aeonik text-[clamp(26px,2.4vw,34px)] leading-none tracking-[-0.03em] text-ndm-ink tabular-nums">{v}</span>
                <span className="mt-1.5 font-inter text-[12px] text-ndm-muted">{l}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* quick answers, then the contents of the guide as jump links */
function GuideAnswers() {
  return (
    <GuideSection id="answers" label="g-answers">
      <Eyebrow className="rv">Quick answers</Eyebrow>
      <h2 id="g-answers" className="sr-only">Quick answers</h2>
      <div className="rv mt-6 grid gap-3 md:grid-cols-3" style={{ transitionDelay: '.06s' }}>
        {G.quick.map(([q, a]) => (
          <article key={q} className="rounded-[22px] bg-white p-[clamp(20px,2vw,28px)] ring-1 ring-ndm-ink/[.06]">
            <h3 className="font-aeonik text-[clamp(19px,1.5vw,22px)] leading-[1.2] tracking-[-0.02em] text-ndm-ink">{q}</h3>
            <p className="mt-3 font-inter text-[14.5px] leading-[1.65] text-ndm-ink/80">{a}</p>
          </article>
        ))}
      </div>
      <nav aria-label="In this guide" className="rv mt-[clamp(32px,3.5vw,48px)] rounded-[24px] bg-ndm-mist/70 p-[clamp(20px,2.4vw,32px)]" style={{ transitionDelay: '.1s' }}>
        <p className="font-mont text-[12px] uppercase tracking-[.16em] text-ndm-muted">In this guide</p>
        <div className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {G.groups.map((g) => (
            <div key={g.title}>
              <p className="font-aeonik text-[18px] text-ndm-ink">{g.title}</p>
              <ul className="mt-2 grid gap-1.5" role="list">
                {g.items.map((t) => (
                  <li key={t.menu}><a href={`#${gKey(t.menu)}`} onClick={(e) => gScroll(gKey(t.menu), e)} className="font-inter text-[14.5px] text-ndm-deep underline-offset-4 hover:underline">{t.name}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </GuideSection>
  );
}

function GuideItem({ t, i }) {
  const k = gKey(t.menu);
  const pic = GUIDE_META.img[k];
  const price = gPrice(k);
  const page = GUIDE_META.page[k];
  return (
    <article id={k} aria-labelledby={`${k}-q`} className="g-item scroll-mt-[170px] grid gap-6 border-t border-ndm-ink/10 py-[clamp(36px,4vw,56px)] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[clamp(32px,4vw,64px)]">
      <div className="rv min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-inter text-[13px] text-ndm-muted">
          <span className="tabular-nums text-ndm-deep">{String(i + 1).padStart(2, '0')}</span><span aria-hidden="true">·</span><span>{t.name}</span>
          {t.rx && <span className="rounded-full bg-ndm-ink/[.06] px-2.5 py-0.5 text-[12px] text-ndm-ink/75">Prescription treatment</span>}
        </p>
        <h3 id={`${k}-q`} className="mt-3 max-w-[30ch] font-aeonik text-[clamp(26px,2.4vw,36px)] font-normal leading-[1.12] tracking-[-0.025em] text-ndm-ink">{t.question}</h3>
        <p className="g-answer mt-5 max-w-[64ch] rounded-[18px] px-5 py-4 font-inter text-[16px] leading-[1.65] text-ndm-ink">{t.answer}</p>
        {t.body.map((b, j) => <p key={j} className="mt-4 max-w-[66ch] font-inter text-[16px] leading-[1.75] text-ndm-ink/80">{b}</p>)}
        {t.rx && <p className="mt-4 max-w-[66ch] font-inter text-[14px] leading-[1.6] text-ndm-muted">A prescription treatment. Whether it is right for you is decided by our medical team at an in-person assessment.</p>}
      </div>
      <aside aria-label={`${t.name} at a glance`} className="rv lg:sticky lg:top-[200px] lg:self-start" style={{ transitionDelay: '.08s' }}>
        <div className="overflow-hidden rounded-[22px] bg-white ring-1 ring-ndm-ink/[.06]">
          {pic && (
            <span className="relative block aspect-[16/10] bg-ndm-mist">
              <img src={pic[0]} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pic[1] || '50% 45%' }} />
            </span>
          )}
          <div className="p-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-aeonik text-[21px] leading-[1.2] tracking-[-0.02em] text-ndm-ink">{t.name}</p>
              <p className="shrink-0 font-inter text-[13.5px] font-medium text-ndm-deep">{price || 'At consultation'}</p>
            </div>
            <dl className="mt-3 grid border-t border-ndm-ink/[.08]">
              {t.facts.map(([l, v]) => (
                <div key={l} className="grid grid-cols-[104px_1fr] gap-3 border-b border-ndm-ink/[.08] py-2.5">
                  <dt className="font-inter text-[12.5px] text-ndm-muted">{l}</dt>
                  <dd className="font-inter text-[13.5px] leading-[1.45] text-ndm-ink/90">{v}</dd>
                </div>
              ))}
            </dl>
            {/* a prescription medicine's name is never shown beside what it is used for (Health Canada advertising rules) */}
            {!t.rx && t.goodFor && t.goodFor.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5" role="list" aria-label="Often considered for">
                {t.goodFor.map((x) => <li key={x} className="rounded-full bg-ndm-mist px-2.5 py-1 font-inter text-[12px] text-ndm-ink/80">{x}</li>)}
              </ul>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              {page ? <Btn href={page} v="ink" sm>{`About ${t.name}`}</Btn> : <Btn href="#/book" v="ink" sm>Ask at your consultation</Btn>}
              {price && <Btn href={gPriceHref(k)} v="line" sm>See prices</Btn>}
            </div>
          </div>
        </div>
      </aside>
    </article>
  );
}

function GuideGroups() {
  let n = 0;
  return (
    <GuideSection id="treatments" label="g-treatments">
      <Eyebrow className="rv">Treatments</Eyebrow>
      <TwoTone id="g-treatments" className="rv mt-5" size="text-[clamp(32px,3.4vw,50px)]" lead={<>Every option,<br /></>} strong="one by one" style={{ transitionDelay: '.06s' }} />
      {G.groups.map((g) => (
        <div key={g.title} className="mt-[clamp(40px,4.5vw,64px)]">
          <div className="rv grid gap-3 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[clamp(32px,4vw,64px)]">
            <div>
              <h2 className="font-aeonik text-[clamp(28px,2.8vw,40px)] font-normal leading-[1.1] tracking-[-0.03em] text-ndm-ink">{g.title}</h2>
              <p className="mt-3 max-w-[62ch] font-inter text-[15.5px] leading-[1.65] text-ndm-muted">{g.intro}</p>
            </div>
          </div>
          <div className="mt-6">
            {g.items.map((t) => <GuideItem key={t.menu} t={t} i={n++} />)}
          </div>
        </div>
      ))}
    </GuideSection>
  );
}

/* before and after (user, 2026-12-22): the gallery's own cases of this category's treatments, as drag sliders */
function GuideCases() {
  const cs = GUIDE_META.cases;
  if (!cs.length) return null;
  return (
    <GuideSection id="results" label="g-results">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <Eyebrow className="rv">Before &amp; after</Eyebrow>
          <TwoTone id="g-results" className="rv mt-5" size="text-[clamp(32px,3.4vw,50px)]" lead={<>Real results,<br /></>} strong="case by case" style={{ transitionDelay: '.06s' }} />
        </div>
        <div className="rv" style={{ transitionDelay: '.1s' }}><Btn href="before-after.html" v="line">See all before &amp; after</Btn></div>
      </div>
      <ul className="no-scrollbar rv -mx-[var(--gx)] mt-8 flex snap-x gap-4 overflow-x-auto px-[var(--gx)] pb-1 md:mx-0 md:grid md:grid-cols-3 md:gap-y-9 md:overflow-visible md:px-0" role="list" style={{ transitionDelay: '.12s', scrollPaddingInline: 'var(--gx)' }}>
        {cs.map(([treat, src, dir], i) => (
          <li key={src} className="w-[78%] shrink-0 snap-start sm:w-[44%] md:w-auto">
            <BaCompare c={{ src, dir, treat, n: i + 1, fx: 50 }} i={i} nudge={i < 3} />
            <p className="mt-3 font-aeonik text-[19px] leading-[1.2] tracking-[-0.01em] text-ndm-ink">{treat}</p>
          </li>
        ))}
      </ul>
      <p className="rv mt-5 font-inter text-[13.5px] text-ndm-muted">Before on the left or top, after on the right or below. Drag a photo to compare. Individual results may vary.</p>
    </GuideSection>
  );
}

/* every treatment side by side: what it is often chosen for, results, sessions and the "from" price */
function GuideCompare() {
  const items = gItems();
  const fact = (t, re) => { const f = t.facts.find(([l]) => re.test(l)); return f ? f[1] : ''; };
  return (
    <GuideSection id="compare" label="g-compare">
      <Eyebrow className="rv">Compare</Eyebrow>
      <TwoTone id="g-compare" className="rv mt-5" size="text-[clamp(32px,3.4vw,50px)]" lead={<>{`All ${items.length} treatments,`}<br /></>} strong="side by side" style={{ transitionDelay: '.06s' }} />
      <div className="rv g-table no-scrollbar mt-8 overflow-x-auto rounded-[22px] bg-white ring-1 ring-ndm-ink/[.06]" style={{ transitionDelay: '.1s' }}>
        <table className="w-full min-w-[860px] border-collapse text-left font-inter text-[14px]">
          <thead>
            <tr className="bg-ndm-night text-white">
              {['Treatment', 'Often considered for', 'Results', 'Sessions', 'From'].map((h) => <th key={h} scope="col" className="px-4 py-3.5 font-medium first:sticky first:left-0 first:bg-ndm-night">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {items.map((t) => {
              const k = gKey(t.menu);
              return (
                <tr key={t.menu} className="border-t border-ndm-ink/[.07] align-top">
                  <th scope="row" className="sticky left-0 w-[190px] bg-white px-4 py-3.5 font-medium text-ndm-ink"><a href={`#${k}`} onClick={(e) => gScroll(k, e)} className="text-ndm-deep underline-offset-4 hover:underline">{t.name}</a></th>
                  <td className="px-4 py-3.5 text-ndm-ink/80">{t.rx ? 'Discussed at your medical assessment' : (t.goodFor || []).join(', ')}</td>
                  <td className="px-4 py-3.5 text-ndm-ink/80">{fact(t, /result/i)}</td>
                  <td className="px-4 py-3.5 text-ndm-ink/80">{fact(t, /session/i)}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-medium text-ndm-ink">{gPrice(k) || 'At consultation'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="rv mt-3 font-inter text-[13px] text-ndm-muted">Prices are the current "from" prices on our price list. Results vary from person to person.</p>
    </GuideSection>
  );
}

/* the long-form sections: cost (with the price list's "from" prices), safety, choosing */
function GuideLong({ s, children }) {
  return (
    <GuideSection id={s.id} label={`${s.id}-q`}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[clamp(32px,4vw,64px)]">
        <div className="min-w-0">
          <Eyebrow className="rv">{{ cost: 'Cost', safety: 'Safety', choose: 'Choosing' }[s.id] || 'Good to know'}</Eyebrow>
          <h2 id={`${s.id}-q`} className="rv mt-5 max-w-[24ch] font-aeonik text-[clamp(30px,3vw,44px)] font-normal leading-[1.1] tracking-[-0.03em] text-ndm-ink" style={{ transitionDelay: '.06s' }}>{s.question}</h2>
          {s.body.map((b, j) => <p key={j} className="rv mt-5 max-w-[66ch] font-inter text-[16px] leading-[1.75] text-ndm-ink/80">{b}</p>)}
          {s.list && s.list.length > 0 && (
            <ul className="rv mt-6 grid max-w-[66ch] gap-2.5" role="list">
              {s.list.map((x) => <li key={x} className="flex items-start gap-2.5 font-inter text-[15px] leading-[1.6] text-ndm-ink/85"><IconCheckBadge className="mt-[3px] shrink-0 text-ndm-deep" />{x}</li>)}
            </ul>
          )}
        </div>
        {children && <div className="rv lg:sticky lg:top-[200px] lg:self-start" style={{ transitionDelay: '.1s' }}>{children}</div>}
      </div>
    </GuideSection>
  );
}

function GuidePrices() {
  const rows = gItems().map((t) => [t, gPrice(gKey(t.menu))]).filter(([, p]) => p);
  if (!rows.length) return null;
  return (
    <div className="rounded-[22px] bg-white p-5 ring-1 ring-ndm-ink/[.06]">
      <p className="font-aeonik text-[21px] text-ndm-ink">Current “from” prices</p>
      <dl className="mt-3 grid border-t border-ndm-ink/[.08]">
        {rows.map(([t, p]) => (
          <div key={t.menu} className="flex items-baseline justify-between gap-4 border-b border-ndm-ink/[.08] py-2.5">
            <dt className="font-inter text-[14px] text-ndm-ink/85">{t.name}</dt>
            <dd className="shrink-0 font-inter text-[14px] font-medium text-ndm-ink">{p}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4"><Btn href="pricing.html" v="line" sm>Full price list</Btn></div>
    </div>
  );
}

function GuidePage() {
  const long = Object.fromEntries(G.sections.map((s) => [s.id, s]));
  return (
    <>
      <div data-page="guide" className="g">
        <GuideHero />
        <div aria-hidden="true" className="h-[clamp(40px,5vw,72px)]" />
        <GuideNav />
        <GuideAnswers />
        <GuideGroups />
        <GuideCases />
        <GuideCompare />
        {long.cost && <GuideLong s={long.cost}><GuidePrices /></GuideLong>}
        {long.safety && <GuideLong s={long.safety} />}
        {long.choose && <GuideLong s={long.choose} />}
        {G.sections.filter((s) => !['cost', 'safety', 'choose'].includes(s.id)).map((s) => <GuideLong key={s.id} s={s} />)}
        <div aria-hidden="true" className="h-[clamp(40px,5vw,72px)]" />
      </div>
      <PageEnd faqs={G.faqs} lead={GUIDE_META.faqLead} strong={GUIDE_META.faqStrong} intro="What people ask us most before their first consultation." />
    </>
  );
}
