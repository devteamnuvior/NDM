/* ---------------------------------------------------------------- laser hair removal page (user, 2026-12-22)
   The words are the live page's (newdermamedlaserclinic.com/laser/laser-hair-removal), in the Botox page's sections. New here: the
   body map (LaserMap) near the top, a standing model with a point per area; a point opens that area in the price list at the
   bottom of the page and scrolls to it. The price list (LaserPrices) is the live one, 37 areas from src/pricing-data.jsx. */
SALE_NAME_SHOWN = false; /* the pills give the offer only, as on the pricing page */

const LHR = {
  crumbs: [['Procedures', 'procedures.html'], 'Laser Hair Removal'],
  nav: [['areas', 'Treatment areas'], ['benefits', 'Benefits'], ['overview', 'About'], ['why-choose', 'Why choose'], ['prices', 'Prices'], ['why', 'Why NewDermaMed'], ['film', 'The clinic'], ['visit', 'Visit us'], ['faq', 'FAQ']],
  title: ['Laser Hair', 'Removal'],
  sub: 'Laser hair removal can reduce unwanted hair for smoother, clearer skin.',
  hero: { d: 'assets/laser/hero.webp', m: 'assets/laser/hero.webp', pos: '40% 50%', alt: 'A woman resting her hand on her leg, laser hair removal at NewDermaMed, Toronto' },
  where: 'At our Uptown clinic, Yonge & Sheppard, and our Downtown clinic, Bay & College, Toronto.',
  facts: [['Treatment Type', 'Laser treatment'], ['Duration', '15-60 minutes'], ['Recovery Time', 'Minimal downtime']],
  glance: 'Sessions are planned for your skin and hair type at a free, in-person consultation.',
  intro: {
    id: 'benefits', tag: 'Benefits', lead: 'Who is', strong: 'Laser Hair Removal for?', img: 'assets/laser/treatment.webp', pos: '40% 50%', alt: 'A provider treating a leg with a laser handpiece',
    text: [
      'Laser hair removal is an option for people who want a long-term reduction of unwanted hair on their body or face. It can be especially helpful for people who are tired of the never-ending cycle of shaving, waxing, or plucking, or who tend to get ingrown hairs, razor bumps, or skin irritation from these methods.',
      'This treatment is offered to both men and women and can be used on areas like the legs, arms, underarms, bikini line, chest, back, and face. With modern technology, it can be made to fit a wide range of skin types and tones, so it can be a good choice for anyone who wants smoother, clearer skin. Individual results may vary.',
    ],
    points: [],
  },
  overview: {
    tag: 'About', lead: 'Everything about', strong: 'Laser Hair Removal', dark: true,
    tabs: [
      { label: 'Treatment Overview', stat: ['15–60', 'minutes per session'], text: ['Laser hair removal is a long-lasting way to reduce unwanted hair on the body and face. Shaving and waxing only give you short-term results. Laser technology, on the other hand, targets hair follicles at the root to reduce future growth. We use advanced tools like Fotona, Cutera CoolGlide, and ProWave LX at NewDermaMed so that treatments can be adjusted to a wide range of skin types and tones. The aim is skin that is smoother and clearer, with little discomfort.'] },
      { label: 'What to Expect', stat: ['Hours', 'for mild redness to settle, usually'], text: ['Depending on the area being treated, a typical laser hair removal session lasts between 15 and 60 minutes. A handheld laser sends controlled pulses of light to the hair follicle to target pigment during the procedure. Patients frequently characterize the sensation as a gentle snap against the skin, although cooling technology aids in reducing discomfort. There may be some mild redness or sensitivity afterward, but this usually goes away within a few hours. It takes multiple sessions to get the best results because hair grows in cycles. After each treatment, the hair may get finer and lighter.'] },
      { label: 'How it Works', stat: ['Anagen', 'the growth phase it targets'], text: ['Laser hair removal works by sending out a focused beam of light that the melanin (pigment) in the hair absorbs. This energy turns into heat, which affects the follicle and can slow future hair growth, while the skin around it is left alone. Because only hairs in the anagen (active growth phase) have enough pigment to be effectively treated, you need to have multiple sessions to target all of your follicles at the right stage.'] },
      { label: 'Maintenance', stat: ['6–8', 'sessions for most patients'], text: ['For best results, most patients need 6 to 8 treatments spaced 4 to 6 weeks apart. Depending on hormonal factors and individual hair cycles, maintenance sessions may be necessary once or twice a year to keep up with any regrowth. Many patients see smoother skin and a reduction in hair growth over time. Results vary.'] },
    ],
  },
  choose: {
    img: 'assets/home/menu/laser-hair-removal.jpg', alt: 'Laser hair removal at NewDermaMed, Toronto', tag: 'Why choose', lead: 'Benefits of', strong: 'Laser Hair Removal',
    cards: [
      ['Long-Term Reduction', 'Can significantly reduce unwanted hair growth over time.'],
      ['Suits Many Skin Types', 'Advanced devices customize treatments for different tones and textures.'],
      ['Smooth, Clear Skin', 'Can reduce ingrown hairs, razor bumps, and irritation from shaving or waxing.'],
      ['Fast & Efficient', 'Treats large or small areas quickly with minimal discomfort.'],
      ['Non-Invasive & Precise', 'Targets hair follicles while sparing the surrounding skin.'],
    ],
  },
  why: PROC.why,
  film: { ...PROC.film, lead: 'Laser Hair Removal' },
  faq: { lead: 'FAQ For', strong: 'Laser Hair Removal', sub: 'Everything you need to know before starting your journey with us.' },
  faqs: [
    ['What is laser hair removal?', 'Laser hair removal is a non-invasive treatment that uses concentrated light energy to target hair follicles, which can reduce unwanted hair growth.'],
    ['What areas can be treated with laser hair removal?', 'It can be performed on almost any area, including the face, underarms, arms, legs, bikini line, chest, and back.'],
    ['How many laser hair removal sessions will I need?', 'Most patients need a series of 6 to 8 treatments, spaced a few weeks apart, to target hairs in the active growth phase for best results.'],
    ['Is laser hair removal suitable for all skin types?', 'With advanced devices like Fotona, Cutera CoolGlide, and ProWave LX, treatments can be adjusted to a wide range of skin types and tones. Suitability is confirmed at your consultation.'],
    ['Does laser hair removal hurt?', 'Most patients describe the sensation as a quick snap or mild warmth. Treatments are generally well tolerated, with minimal discomfort and little to no downtime.'],
  ],
};

/* the price list's treatments by body part; the ids are the menu's #area-<id> links. Every line of the list is in one part */
const LHR_ZONES = [
  { id: 'face', label: 'Face & neck', items: ['Full face', 'Half Face', 'Eyebrows', 'LHR - Sideburns', 'LHR - Lip (Upper & Lower)', 'LHR - Lip (Upper)', 'Chin', 'LHR - Chin & Anterior Neck', 'Entire Neck', 'LHR - Neck (Front)', 'LHR - Neck (Back)'] },
  { id: 'arms', label: 'Arms & underarms', items: ['LHR - Underarms', 'LHR - Arms (Full)', 'LHR - Arms (Upper)', 'LHR - Arms (Lower)', 'Hands & Fingers', 'LHR - Shoulders'] },
  { id: 'chest', label: 'Chest & abdomen', items: ['LHR - Chest', 'LHR - Abdomen', 'Chest & Abdomen', 'Chest, Abdomen & Shoulders', 'Linea Alba', 'Areola'] },
  { id: 'back', label: 'Back & shoulders', items: ['LHR - Back (Full)', 'LHR - Back (Upper)', 'LHR - Back (Lower)', 'Full Back & Shoulders', 'Upper Back & Shoulders'] },
  { id: 'bikini', label: 'Bikini & Brazilian', items: ['Bikini', 'LHR - Brazilian', 'LHR - Buttocks'] },
  { id: 'legs', label: 'Legs & feet', items: ['LHR - Legs (Full)', 'LHR - Legs (Upper)', 'LHR - Legs (Lower)', 'Full Legs & Bikini', 'Full Legs & Brazilian', 'LHR - Feet & Toes'] },
];
const LHR_CAT = PRICE_BY_ID['laser-hair-removal'];
const LHR_FIRST = 8; /* how many areas show before "Show all" */
const lhrName = (n) => n.replace(/^LHR - /, '').replace(/\bface\b/, 'Face');
const lhrZone = (item) => (LHR_ZONES.find((z) => z.items.includes(item)) || {}).id;
/* the lowest price per session of one area, with the sale's checkout price where there is one */
const lhrFrom = (item) => {
  const it = LHR_CAT.items.find((x) => x[0] === item); if (!it) return null;
  let best = null;
  it[2].forEach(([label, price, was, , code]) => { const n = pCount(label), v = (code && code < price ? code : price) / n; if (!best || v <= best.v + 0.001) best = { v, label, n, reg: was ? Math.round(was / n) : 0 }; });
  return { value: fromValue(best.v), src: { label: best.label, reg: best.reg } };
};

/* the points on the photo: x and y are percentages of the photo, ly the height of the label, side the edge it sits on */
const LHR_PHOTO = { src: 'assets/laser/body-map.webp', alt: 'A standing model showing the areas that can be treated with laser hair removal' };
const LHR_POINTS = [
  { label: 'Face', item: 'Full face', x: 46, y: 22.4, ly: 16, side: 'l' },
  { label: 'Lips & chin', item: 'LHR - Lip (Upper & Lower)', x: 52.4, y: 25.4, ly: 25.5, side: 'l' },
  { label: 'Underarms', item: 'LHR - Underarms', x: 38.5, y: 33.6, ly: 35, side: 'l' },
  { label: 'Abdomen', item: 'LHR - Abdomen', x: 50, y: 46.5, ly: 46.5, side: 'l' },
  { label: 'Bikini', item: 'Bikini', x: 43.8, y: 54.6, ly: 58, side: 'l' },
  { label: 'Lower legs', item: 'LHR - Legs (Lower)', x: 42.5, y: 82, ly: 80, side: 'l' },
  { label: 'Hands', item: 'Hands & Fingers', x: 52.5, y: 4.4, ly: 5, side: 'r' },
  { label: 'Lower arms', item: 'LHR - Arms (Lower)', x: 59, y: 12.4, ly: 14, side: 'r' },
  { label: 'Upper arms', item: 'LHR - Arms (Upper)', x: 66.8, y: 22.5, ly: 23, side: 'r' },
  { label: 'Neck', item: 'LHR - Neck (Front)', x: 51.8, y: 28.8, ly: 32, side: 'r' },
  { label: 'Chest', item: 'LHR - Chest', x: 54, y: 33.4, ly: 41, side: 'r' },
  { label: 'Upper legs', item: 'LHR - Legs (Upper)', x: 57.5, y: 65, ly: 62, side: 'r' },
  { label: 'Feet', item: 'LHR - Feet & Toes', x: 51, y: 96, ly: 95, side: 'r' },
];
/* areas the front view cannot show */
const LHR_BACK = [['Full back', 'LHR - Back (Full)'], ['Upper back', 'LHR - Back (Upper)'], ['Lower back', 'LHR - Back (Lower)'], ['Shoulders', 'LHR - Shoulders'], ['Back of neck', 'LHR - Neck (Back)'], ['Buttocks', 'LHR - Buttocks']];
const lhrPick = (item) => (e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('lhr-pick', { detail: { item } })); };

const LHR_CSS = `
  .lm-stage{--lm-bg:#E7E5E3;position:relative;overflow:hidden;background:var(--lm-bg);border-radius:32px;aspect-ratio:1180/900}
  .lm-photo{position:absolute;top:0;bottom:0;left:50%;height:100%;width:auto;aspect-ratio:887/1774;transform:translateX(-50%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
  .lm-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .lm-lines path{fill:none;stroke:#0F80C3;stroke-opacity:.38;stroke-width:1;vector-effect:non-scaling-stroke;transition:stroke-opacity .25s,stroke-width .25s}
  .lm-lines path.is-hot{stroke-opacity:1;stroke-width:1.75}
  .lm-dot{position:absolute;display:grid;place-items:center;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%}
  .lm-dot i{position:relative;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.72);box-shadow:inset 0 0 0 1.5px #0F80C3,0 3px 10px -2px rgba(15,60,95,.5);transition:transform .3s var(--e-out),background .25s}
  .lm-dot i::after{content:"";position:absolute;inset:5px;border-radius:50%;background:#0F80C3;transition:background .25s}
  .lm-dot.is-hot i{transform:scale(1.35);background:#0F80C3}
  .lm-dot.is-hot i::after{background:#fff}
  .lm-tag{position:absolute;transform:translateY(-50%);display:block;padding:7px 0;color:#1B242B;transition:color .25s}
  .lm-tag b{display:block;font-weight:400;font-size:clamp(18px,1.6vw,23px);line-height:1.1;letter-spacing:-.015em}
  .lm-tag span{display:block;margin-top:3px;font-size:13px;line-height:1.2;color:#5A646C}
  .lm-tag.is-hot{color:#0F80C3}
  .lm-tag.is-l{right:73%;text-align:right}
  .lm-tag.is-r{left:73%}
  .lm-tag:focus-visible,.lm-dot:focus-visible,.lm-pill:focus-visible{outline:2px solid #0F80C3;outline-offset:2px;border-radius:12px}
  .lm-dot:focus-visible{border-radius:50%}
  .lm-pill{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px rgba(27,36,43,.09);font-size:14px;color:#1B242B;transition:color .2s,box-shadow .2s}
  .lm-pill span{color:#5A646C}
  .lm-pill:hover{color:#0F80C3;box-shadow:inset 0 0 0 1.5px #0F80C3}
  @media (max-width:767px){
    .lm-stage{aspect-ratio:335/690;border-radius:24px}
    .lm-tag.is-l{right:auto;left:12px;text-align:left}
    .lm-tag.is-r{left:auto;right:12px;text-align:right}
    .lm-tag{max-width:84px;padding:5px 0}
    .lm-tag b{font-size:15.5px}
    .lm-tag span{font-size:12px;margin-top:2px}
    .lm-dot i{width:15px;height:15px}
    .lm-dot i::after{inset:4px}
    .lm-photo{-webkit-mask-image:none;mask-image:none}
  }
  .lp-chip{display:inline-flex;align-items:center;gap:8px;flex-shrink:0;min-height:42px;border-radius:999px;padding:0 10px 0 16px;font-size:14px;background:#fff;color:rgba(27,36,43,.82);box-shadow:inset 0 0 0 1px rgba(27,36,43,.09);transition:color .2s,background .2s,box-shadow .2s}
  .lp-chip small{border-radius:999px;padding:2px 8px;font-size:12px;background:rgba(27,36,43,.06);color:#5A646C}
  .lp-chip:hover{color:#1B242B;box-shadow:inset 0 0 0 1px rgba(15,128,195,.35)}
  .lp-chip.is-on{background:#0F80C3;color:#fff;box-shadow:none}
  .lp-chip.is-on small{background:rgba(255,255,255,.22);color:#fff}
  .lp-row{scroll-margin-top:200px}
  .lp-row.is-picked>.pr-ghead{animation:lpPick 1.8s ease-out}
  @keyframes lpPick{0%,45%{background:rgba(38,177,231,.16)}100%{background:rgba(38,177,231,0)}}
  @media (prefers-reduced-motion:reduce){.lp-row.is-picked>.pr-ghead{animation:none}}
`;

function LaserMap({ p }) {
  const ref = useRef(null);
  useReveal(ref);
  const small = useMedia('(max-width: 767px)');
  const [hot, setHot] = useState('');
  /* the photo's share of the stage's width: the stage is 1180 by 900 (phones 335 by 690) and the photo is half as wide as it is tall */
  const fw = small ? 690 / 2 / 335 : 900 / 2 / 1180;
  const X = (x) => 50 + (x - 50) * fw;
  const on = (label) => ({ onMouseEnter: () => setHot(label), onMouseLeave: () => setHot(''), onFocus: () => setHot(label), onBlur: () => setHot('') });
  return (
    <section ref={ref} id="areas" aria-labelledby="areas-title" className="relative z-10 scroll-mt-[150px] bg-ndm-paper px-[var(--gx)] py-[clamp(56px,6vw,88px)]">
      <TxHead p={p} id="areas" tag="Treatment areas" hid="areas-title" lead="Where would you" strong="like less hair?" text="Choose a point on the body. It takes you to the price of that area." />
      <div className={`${TX_WRAP} rv mt-[clamp(28px,3.4vw,48px)]`} style={{ transitionDelay: '.1s' }}>
        <div className="lm-stage">
          <img src={LHR_PHOTO.src} alt={LHR_PHOTO.alt} width="887" height="1774" loading="lazy" decoding="async" className="lm-photo" />
          <svg aria-hidden="true" className="lm-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
            {LHR_POINTS.map((t) => {
              const from = small ? (t.side === 'l' ? 28 : 71) : (t.side === 'l' ? 28 : 72);
              const mid = small ? from : (t.side === 'l' ? 32 : 68);
              return <path key={t.label} className={hot === t.label ? 'is-hot' : ''} d={`M${from} ${t.ly}H${mid}L${X(t.x)} ${t.y}`} />;
            })}
          </svg>
          {LHR_POINTS.map((t) => (
            <a key={`d-${t.label}`} href="#prices" tabIndex={-1} aria-hidden="true" onClick={lhrPick(t.item)} {...on(t.label)} className={`lm-dot ${hot === t.label ? 'is-hot' : ''}`} style={{ left: `${X(t.x)}%`, top: `${t.y}%` }}><i /></a>
          ))}
          {LHR_POINTS.map((t) => {
            const f = lhrFrom(t.item);
            return (
              <a key={t.label} href="#prices" onClick={lhrPick(t.item)} {...on(t.label)} className={`lm-tag is-${t.side} ${hot === t.label ? 'is-hot' : ''}`} style={{ top: `${t.ly}%` }}>
                <b className="font-aeonik">{t.label}</b>{f && <span className="font-inter">from {pfmt(f.value)}</span>}
              </a>
            );
          })}
        </div>
        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-center md:gap-5">
          <p className="shrink-0 font-inter text-[14.5px] text-ndm-muted">On the back of the body</p>
          <ul className="flex flex-wrap gap-2" role="list">
            {LHR_BACK.map(([l, item]) => { const f = lhrFrom(item); return <li key={l}><a href="#prices" onClick={lhrPick(item)} className="lm-pill font-inter">{l}{f && <span>{pfmt(f.value)}</span>}</a></li>; })}
          </ul>
        </div>
        <p className="mt-4 text-center font-inter text-[13px] text-ndm-muted">Prices are per session, from the lowest package price. Individual results may vary.</p>
      </div>
    </section>
  );
}

/* the price list: the live page's rows, one per area, that open to their packages. It starts with the first eight; a point on the
   body map, a body part's tab or a menu link shows that part, with the chosen area open */
function LaserPrices({ p }) {
  const ref = useRef(null);
  useReveal(ref);
  const [zone, setZone] = useState('all');
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState({});
  const [picked, setPicked] = useState('');
  const goTo = (id, off) => setTimeout(() => { const el = document.getElementById(id); if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - off); }, 80);
  useEffect(() => {
    const pick = (e) => {
      const { item } = e.detail;
      setZone(lhrZone(item)); setOpen({ [item]: true }); setPicked('');
      setTimeout(() => setPicked(item), 700);
      goTo(`lp-${gSlug(item)}`, 250);
    };
    const hash = () => { const m = /^#area-(\w+)$/.exec(location.hash); if (m && LHR_ZONES.some((z) => z.id === m[1])) { setZone(m[1]); setOpen({}); goTo('lp-tabs', 200); } };
    window.addEventListener('lhr-pick', pick); window.addEventListener('hashchange', hash);
    const t = setTimeout(hash, 600);
    return () => { window.removeEventListener('lhr-pick', pick); window.removeEventListener('hashchange', hash); clearTimeout(t); };
  }, []);
  const names = zone === 'all' ? LHR_CAT.items.map((x) => x[0]) : LHR_ZONES.find((z) => z.id === zone).items;
  const shown = zone === 'all' && !all ? names.slice(0, LHR_FIRST) : names;
  return (
    <section ref={ref} id="prices" aria-labelledby="prices-title" className="proc-peach relative z-10 scroll-mt-[150px] px-[var(--gx)] py-[clamp(64px,7vw,110px)]">
      <div className="mx-auto max-w-[1040px]">
        <div className="text-center">
          <Eyebrow className="rv"><span className="tabular-nums text-ndm-deep">{txNum(p, 'prices')}</span>Price list</Eyebrow>
          <TwoTone id="prices-title" className="rv mx-auto mt-5" lead={twoLine('How much does Laser Hair Removal')} strong="cost in Toronto?" style={{ transitionDelay: '.06s' }} />
          <p className="rv mx-auto mt-5 max-w-[52ch] font-inter text-[15.5px] leading-[1.6] text-ndm-muted" style={{ transitionDelay: '.1s' }}>Prices per session and per package, with current offers. Your plan and final price are confirmed at your free consultation.</p>
        </div>
        <div id="lp-tabs" role="group" aria-label="Show one part of the body" className="no-scrollbar -mx-[var(--gx)] mt-[clamp(28px,3.4vw,44px)] flex gap-2 overflow-x-auto px-[var(--gx)] py-1 md:mx-0 md:flex-wrap md:justify-center md:px-0">
          {[{ id: 'all', label: 'All areas', items: LHR_CAT.items }, ...LHR_ZONES].map((z) => (
            <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => { setZone(z.id); setOpen({}); }} className={`lp-chip font-inter ${zone === z.id ? 'is-on' : ''}`}>{z.label}<small className="tabular-nums">{z.items.length}</small></button>
          ))}
        </div>
        <ul className="pr-groups mt-6" role="list">
          {shown.map((name) => {
            const it = LHR_CAT.items.find((x) => x[0] === name), id = gSlug(name), on = !!open[name], f = lhrFrom(name);
            return (
              <li key={name} id={`lp-${id}`} className={`lp-row pr-group ${on ? 'is-open' : ''} ${picked === name ? 'is-picked' : ''}`}>
                <h3 className="pr-ghead m-0">
                  <button type="button" id={`lph-${id}`} aria-expanded={on} aria-controls={`lpb-${id}`} onClick={() => setOpen((o) => ({ ...o, [name]: !o[name] }))}
                    className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-[22px] text-left sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-6">
                    <span className="min-w-0">
                      <span className="block font-inter text-[12.5px] tabular-nums text-ndm-muted">{it[2].length} options</span>
                      <span className="mt-1.5 block font-aeonik text-[clamp(24px,2.2vw,32px)] leading-[1.1] tracking-[-0.025em] text-ndm-ink transition-colors group-hover:text-ndm-deep">{lhrName(name)}</span>
                    </span>
                    <span className="col-start-1 row-start-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:col-start-2 sm:row-start-1 sm:justify-end">
                      <SaleTag offer="" badge={saleBadge(it[2].map((r) => saleWords(r[3] || '')))} coded={badgeCoded(it[2])} />
                      <FromPrice value={f.value} unit=" / session" src={f.src} />
                    </span>
                    <span aria-hidden="true" className="pr-plus pr-gplus col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1"><i /><i /></span>
                  </button>
                </h3>
                <div id={`lpb-${id}`} role="region" aria-labelledby={`lph-${id}`} className="pr-body" {...(on ? {} : { inert: '' })}>
                  <div>
                    <ul className="pr-sub grid gap-2 py-4" role="list">
                      {it[2].map(([label, price, was, tag, code]) => {
                        const line = { key: `${name}|${label}`, cat: 'Laser Hair Removal', name: lhrName(name), label, price: code && code < price ? code : price, was: was || 0, unit: '' };
                        return <OptionRow key={label} mark={label === f.src.label} label={label} price={price} was={was || 0} code={code} tag={tag} unit="" action={<QtyControl line={line} label={`${lhrName(name)}, ${label}`} />} />;
                      })}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {zone === 'all' && !all && <div className="mt-6 text-center"><button type="button" onClick={() => setAll(true)} className="btn btn-line"><span>{`Show all ${names.length} areas`}</span></button></div>}
        <div className="rv mt-10 flex flex-wrap justify-center gap-3" style={{ transitionDelay: '.18s' }}>
          <Btn href="#/book" v="book">Book Free Consultation</Btn>
          <Btn href="pricing.html#prices" v="line">All treatment prices</Btn>
        </div>
        <p className="mt-8 text-center font-inter text-[12.5px] leading-[1.6] text-ndm-muted">Prices in CAD from the current NewDermaMed price list and subject to change. Your final price is confirmed at your free consultation.</p>
      </div>
    </section>
  );
}
const gSlug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
