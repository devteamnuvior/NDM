/* ---------------------------------------------------------------- the ending every treatment page shares (user, 2026-12-18)
   Why NewDermaMed, Our team, Testimonials, Visit us and the FAQ, as on Botox, Aptos and the concern page, then the Free consultation
   card in place of Start your journey. Used by procedures.html and the category pages. Needs treatment-ui.jsx (TxWhy, TxVisit) and
   procedure-ui.jsx (PROC.why). PageEnd returns its sections as children of <main>, so the spacing rules below reach them. */
const PE_CSS = `
  main{--tx:max(var(--gx),calc((100% - 1180px) / 2))}
  main>section#why,main>section[aria-labelledby="team"],main>section[aria-labelledby="testimonials"],main>section#visit{padding-top:clamp(64px,7vw,104px)!important;padding-bottom:clamp(64px,7vw,104px)!important}
  main>section#visit{padding-bottom:clamp(16px,2vw,28px)!important}
  main>section[aria-labelledby="team"],main>section[aria-labelledby="faq"]{padding-left:var(--tx)!important;padding-right:var(--tx)!important}
  main>section[aria-labelledby="testimonials"]{padding-left:0!important;padding-right:0!important}
  main>section[aria-labelledby="testimonials"]>div:not(.promo-rev-rows),main>section[aria-labelledby="testimonials"]>p{padding-left:var(--tx)!important;padding-right:var(--tx)!important}
  main>section[aria-labelledby="faq"]{padding-top:clamp(48px,5vw,72px)!important;padding-bottom:clamp(64px,7vw,104px)!important}
  main>section[aria-labelledby="faq"] .lg\\:sticky{top:200px}
  .pe-book{background:radial-gradient(120% 90% at 100% 0%,rgba(38,177,231,.35) 0%,rgba(38,177,231,0) 55%),linear-gradient(155deg,#0f5e92 0%,#0a3d60 55%,#0b2234 100%)}
  .pe-book-img{-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 45%);mask-image:linear-gradient(90deg,transparent 0%,#000 45%);opacity:.85}
`;

/* the closing Free consultation card (first made for the treatments hub) */
function ConsultCard({ lead = 'Not sure where to start?', strong = 'Let us help you choose', text }) {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section ref={ref} aria-labelledby="pe-book" className="relative z-10 bg-ndm-paper px-[var(--tx)] pb-[clamp(72px,8vw,120px)]">
      <div className="pe-book rv relative overflow-hidden rounded-[30px] px-[clamp(24px,4vw,64px)] py-[clamp(40px,5vw,72px)] text-white">
        <img src="assets/hero/clinic-exterior.jpg" alt="" loading="lazy" className="pe-book-img absolute inset-y-0 right-0 hidden h-full w-[52%] object-cover lg:block" />
        <div className="relative max-w-[640px]">
          <Eyebrow dark>Free consultation</Eyebrow>
          <TwoTone id="pe-book" dark className="mt-5" size="text-[clamp(32px,3.6vw,52px)]" lead={<>{lead}<br /></>} strong={strong} />
          <p className="mt-5 max-w-[50ch] font-inter text-[16px] leading-[1.6] text-white/80">{text || 'Book a free, no-obligation consultation with a VISIA® skin analysis. You leave with a clear plan, the costs and the time it may take, then decide in your own time.'}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn href="#/book" v="book" hot>Book Free Consultation</Btn>
            {PHONES.map((p) => <Btn key={p.label} href={tel(p.num)} v="glass">{`Call ${p.label}`}</Btn>)}
          </div>
        </div>
      </div>
    </section>
  );
}

function PageEnd({ faqs, lead = 'Your top questions,', strong = 'answered', intro, consult = {} }) {
  return (
    <>
      <style>{PE_CSS}</style>
      <TxWhy p={{ why: PROC.why }} />
      <Team />
      <PromoReviews />
      <TxVisit p={{}} />
      <div id="faq" aria-hidden="true" className="scroll-mt-[150px]" />
      <Faq items={faqs} lead={<>{lead}<br /></>} strong={strong} intro={intro} />
      <ConsultCard {...consult} />
    </>
  );
}
