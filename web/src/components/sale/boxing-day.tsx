"use client";
/* eslint-disable @next/next/no-img-element -- the page's photos are plain images, as on /holiday-sale */

/*
 * The Boxing Day page (/boxing-day, user, 2026-12-23), a review build. The header, the strip, "See the clinic" with
 * the awards and the footer are the Holiday Sale page's own (components/sale/vip-sale-v2.tsx); the hero is that
 * page's hero with the Boxing Day words and the clinic photo; the price list and the gift (the bar at the bottom of
 * the screen and the sheet it opens) follow the team's planning sheet, design "Exosome bar at the bottom".
 * The prices are a copy of that sheet, not WooCommerce's: see config/boxing-day.ts before this page goes live.
 */
import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { Clinic, Footer, Header, Tag, Title, Words } from "@/components/sale/vip-sale-v2";
import { BOXING_DATES, BOXING_DAY, BOXING_GIFT, BOXING_HERO, type BoxGroup, type BoxItem, type BoxOpt } from "@/config/boxing-day";
import { CLINICS } from "@/config/site";
import { useOnScroll } from "@/hooks/use-on-scroll";
import { withBase } from "@/lib/base-path";
import { byId } from "@/lib/dom";
import { optimized, optimizedSrcSet } from "@/lib/optimized-image";
import { scrollToY } from "@/lib/smooth-scroll";

/** The clinic from the street, the Holiday Sale hero's photo. */
const PHOTO = { src: "/assets/hero/clinic-exterior.jpg", width: 1536, height: 1024 };
const VIALS = "/assets/boxing-day/vials.jpg";
const HOURGLASS = "/assets/boxing-day/skinretin-hourglass.jpg";
const GIFT_LABEL = `${BOXING_GIFT.label}, ${BOXING_GIFT.value}. See what you get`;

/** What the gift sheet was opened from: the whole sale, a category or treatment (`head`), or one package. */
type GiftFrom = { head: boolean; label: string; price?: string; group?: string; item?: string };
const ALL: GiftFrom = { head: true, label: "selected Boxing Day packages" };

const toList = (e?: MouseEvent) => {
  const el = byId("vip-list");
  if (!el) return;
  e?.preventDefault();
  scrollToY(el.getBoundingClientRect().top + window.scrollY - 76);
};

/* ------------------------------------------------------------------ icons */

const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const IconGift = () => <svg {...svg} strokeWidth="2"><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" /></svg>;
const IconFlame = () => <svg {...svg} strokeWidth="2"><path d="M12 3c1 3-1.5 5-3 7.2C7.8 12 7 13.4 7 15a5 5 0 0 0 10 0c0-2-1-3.6-2-5-.4 1-1 1.6-2 2 .6-3 0-6-1-9z" /></svg>;
const IconChevron = () => <svg {...svg} strokeWidth="3"><path d="M9 6l6 6-6 6" /></svg>;
const IconArrow = () => <svg {...svg} strokeWidth="2.2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const IconCross = () => <svg {...svg} strokeWidth="2.6"><path d="M6 6l12 12M18 6L6 18" /></svg>;

/* ------------------------------------------------------------------ hero */

function Hero({ best, openGift }: { best: number; openGift: () => void }) {
  const h = BOXING_HERO;
  return (
    <section aria-labelledby="v2-title" className="vip-hero bx-hero relative isolate overflow-hidden text-white">
      <img src={optimized(PHOTO.src, 1080)} srcSet={optimizedSrcSet(PHOTO.src, [640, 828, 1080, 1920]) || undefined} sizes="(min-width: 1024px) 60vw, 100vw" width={PHOTO.width} height={PHOTO.height} alt="" fetchPriority="high" className="vip-hero-pic absolute right-0 top-0 -z-10 h-[46%] w-full object-cover object-[58%_50%] lg:h-full lg:w-[60%]" />
      <div className="vip-hero-in mx-auto grid max-w-[1280px] gap-8 px-[var(--gx)] pb-[clamp(34px,4.4vw,60px)] pt-[clamp(26px,4.4vw,60px)] lg:grid-cols-[minmax(0,1.06fr)_minmax(0,.94fr)] lg:items-center lg:gap-12">
        <div>
          <h1 id="v2-title" className="font-aeonik font-normal text-white">
            <span className="block text-[clamp(46px,5.6vw,76px)] leading-none tracking-[-0.02em]">{BOXING_DAY.page.heading[0]} <span className="tt-strong v2-shine">{BOXING_DAY.page.heading[1]}</span></span>
            <span className="mt-1 flex flex-wrap items-baseline gap-x-3 leading-none">
              <small className="font-inter text-[12px] font-semibold uppercase tracking-[.3em] text-[color:var(--v-D5DEE8)]">Up to</small>
              <b className="bx-num v2-gold text-[clamp(96px,11.5vw,156px)] font-normal leading-[.98] tracking-[-0.03em]" style={{ "--to": best } as CSSProperties}><span className="sr-only">{best}</span><i aria-hidden="true" />%</b>
              <span className="tt-strong text-[clamp(40px,4.6vw,62px)] text-white">off</span>
              <span className="bx-plus">{h.plus}</span>
            </span>
          </h1>
          <div id="v2-cta" className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3.5">
            <a href="#vip-list" onClick={toList} className="btn bfd-cta h-[54px] px-8 text-[16.5px] font-semibold max-sm:w-full">{h.button}</a>
            <button type="button" aria-haspopup="dialog" onClick={openGift} className="bx-ghost max-sm:w-full">{h.gift}</button>
          </div>
        </div>
        <div aria-hidden="true" className="hidden lg:block" />
      </div>
      <Facts />
    </section>
  );
}

/* ------------------------------------------------------------------ the four facts at the foot of the hero */

/* Two-tone marks drawn for this strip; each has a part that moves when its fact is hovered (styles/boxing-day.css). */
const mark = { viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const MarkAward = () => (
  <svg {...mark} className="bx-mk is-award">
    <path className="tint rb" d="M11 18.5 8.5 28l7.5-3.6L23.5 28 21 18.5" />
    <circle className="tint" cx="16" cy="12" r="8.5" />
    <circle className="dash" cx="16" cy="12" r="5.7" strokeDasharray="1.2 2.38" strokeWidth="1.2" />
    <path className="star" d="M16 8.3l1.15 2.33 2.57.37-1.86 1.81.44 2.56L16 14.16l-2.3 1.21.44-2.56-1.86-1.81 2.57-.37z" fill="#fff" stroke="none" />
  </svg>
);
const MarkYears = () => (
  <svg {...mark} className="bx-mk is-years">
    <circle className="tint" cx="16" cy="16" r="9.5" stroke="none" />
    <circle className="ring" cx="16" cy="16" r="13" strokeDasharray="5.2 3" />
    <path className="tick" d="M16 1.5v2.6M16 27.9v2.6M1.5 16h2.6M27.9 16h2.6" strokeWidth="1.2" opacity=".6" />
    <text x="16" y="20.1" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff" stroke="none" fontFamily="Manrope, Helvetica Neue, Arial, sans-serif">16</text>
  </svg>
);
const MarkScan = () => (
  <svg {...mark} className="bx-mk is-scan">
    <path d="M4 10V7a3 3 0 0 1 3-3h3M22 4h3a3 3 0 0 1 3 3v3M28 22v3a3 3 0 0 1-3 3h-3M10 28H7a3 3 0 0 1-3-3v-3" />
    <path className="tint" d="M16 8.5c3.3 0 5.2 2.3 5.2 5.6 0 3.9-2.3 7.4-5.2 7.4s-5.2-3.5-5.2-7.4c0-3.3 1.9-5.6 5.2-5.6z" />
    <path d="M13.6 14.3h.01M18.4 14.3h.01" strokeWidth="2" /><path d="M14.2 17.9c1.1.8 2.5.8 3.6 0" strokeWidth="1.2" />
    <path className="beam" d="M6.5 16h19" stroke="#fff" strokeWidth="1.4" />
  </svg>
);
const MarkPins = () => (
  <svg {...mark} className="bx-mk is-pins">
    <ellipse className="wave" cx="16" cy="27" rx="9" ry="2.4" strokeWidth="1.2" opacity=".55" />
    <g className="pin p2"><path className="tint" d="M22.5 21.5s4.5-4.2 4.5-8a4.5 4.5 0 0 0-9 0c0 3.8 4.5 8 4.5 8z" /><circle cx="22.5" cy="13.5" r="1.5" fill="#fff" stroke="none" /></g>
    <g className="pin p1"><path className="tint" d="M11.5 25.5s6.5-6 6.5-11.3a6.5 6.5 0 0 0-13 0c0 5.3 6.5 11.3 6.5 11.3z" /><circle cx="11.5" cy="14.2" r="2.2" fill="#fff" stroke="none" /></g>
  </svg>
);

/** The row at the foot of the hero, over the photo: the Holiday Sale page's four facts in one slim row, each with its own mark. */
function Facts() {
  const s = BOXING_DAY.strip;
  const [visit, extra] = s.visit.split(" and ");
  const rows = [
    { mark: <MarkAward />, a: s.award, b: s.awardYears },
    { mark: <MarkYears />, a: s.years, b: s.yearsIn },
    { mark: <MarkScan />, a: visit, b: extra ? `and ${extra}` : "" },
    { mark: <MarkPins />, a: `${CLINICS.length} clinics`, b: CLINICS.map((c) => c.near).join(" · ") },
  ];
  return (
    <div className="bx-facts">
      <ul role="list" aria-label="About NewDermaMed">
        {rows.map((r) => <li key={r.a}>{r.mark}<span className="tx"><b>{r.a}</b>{r.b && <small>{r.b}</small>}</span></li>)}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ the price list */

/** The offer tag of a row: black and red halves; where the gift applies, the last half is a gift. */
function Badge({ a, b, gift = false }: { a?: string; b?: string; gift?: boolean }) {
  const first = (a || "").replace(/^HOLIDAY SALE /, "");
  if (!first && !b && !gift) return null;
  return (
    <span className={`bx-wb${first && b && gift ? " is-long" : ""}`}>
      {first && <span className="a">{first}</span>}
      {b && <span className="b">{b}</span>}
      {gift ? <span className="b gf"><IconGift /><span className="sr-only">with the free gift</span></span> : !b && <span className="b"><IconFlame /></span>}
    </span>
  );
}

const Price = ({ was, now, unit, low }: { was?: string; now: string; unit?: string; low?: string }) => (
  <span className="bx-wp">From {was && <s>{was}</s>}<b className={was ? "is-sale" : ""}>{now}</b>{unit && ` ${unit}`}{low && <span className="bx-wsrc">{low.split(", ").pop()}</span>}</span>
);

/** The gift on a package: a small dark card with the three gifts' photos, that opens the sheet. */
const GiftStrip = ({ wide, onClick }: { wide: boolean; onClick: () => void }) => (
  <button type="button" aria-haspopup="dialog" aria-label={GIFT_LABEL} onClick={onClick} className={`bx-gs ${wide ? "is-wide" : "is-narrow"}`}>
    <span className="pics">
      {BOXING_GIFT.items.map((g) => <img key={g.name} src={withBase(g.photo)} alt="" width="56" height="56" loading="lazy" decoding="async" style={{ objectPosition: g.pos }} />)}
    </span>
    <span className="t"><small>Free gift</small><b><i>Exosome</i> treatment + 2 gifts</b></span>
    <span className="val">{BOXING_GIFT.value}</span>
    <span className="v"><span>See gift</span><IconChevron /></span>
  </button>
);

function Package({ o, path, onGift }: { o: BoxOpt; path: string; onGift: (from: GiftFrom) => void }) {
  const open = () => onGift({ head: false, label: `${path}, ${o.name}`, price: o.now });
  /* a package with no offer of its own needs no tag: the gift card beside it says it */
  const tag = (o.a || o.b) && <Badge a={o.a} b={o.b} gift={o.gift} />;
  return (
    <li className={`bx-wc${o.feat ? " is-feat" : ""}`}>
      <div className="bx-ca">
        <span className="bx-cn">{o.name}</span>
        {o.per && <span className="bx-cp">{o.per}</span>}
        {(o.a || o.b || o.gift) && <div className="bx-cb">{tag}{o.gift && <GiftStrip wide onClick={open} />}</div>}
      </div>
      <div className="bx-cz">{o.was && <s>{o.was}</s>}<b className={o.was ? "is-sale" : ""}>{o.now}</b>{o.save && <small>{o.save}</small>}</div>
      {/* review build: the prices are not WooCommerce's yet, so nothing can be added to the cart from here */}
      <span className="bx-cu" aria-hidden="true">Add to cart</span>
      {o.gift && <GiftStrip wide={false} onClick={open} />}
    </li>
  );
}

function Head({ level, d, count, low, open, toggle }: { level: "g" | "i"; d: BoxGroup | BoxItem; count?: string; low?: string; open: boolean; toggle: () => void }) {
  const Name = level === "g" ? "h3" : "h4";
  return (
    <div className={`bx-wh is-${level}`} onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) toggle(); }}>
      <div className="bx-wtop">{count && <span className="bx-ct">{count}</span>}</div>
      <Name className="bx-nm">{d.name.replace("Skin Booster and Bio-stimulators", "Skin Booster & Bio-stimulators")}</Name>
      {"sub" in d && d.sub && <span className="bx-sb2">{d.sub}</span>}
      <div className="bx-mt"><Badge a={d.a} b={d.b} gift={d.gift} /><Price was={d.was} now={d.now} unit={d.unit} low={low} /></div>
      <button type="button" aria-expanded={open} aria-label={`Show or hide ${d.name}`} onClick={toggle} className="bx-wt" />
    </div>
  );
}

function PriceList({ groups, opened, flip, onGift }: { groups: BoxGroup[]; opened: Set<string>; flip: (id: string) => void; onGift: (from: GiftFrom) => void }) {
  const w = BOXING_DAY.list;
  return (
    <section id="vip-list" aria-labelledby="bx-list-title" className="bx-sec scroll-mt-[64px] px-[var(--gx)] pb-[clamp(60px,8vw,110px)] pt-[clamp(44px,6vw,84px)] text-ndm-ink">
      <div className="mx-auto max-w-[1180px]">
        <Tag>{BOXING_DATES}</Tag>
        <Title id="bx-list-title" lead={w.lead} strong={w.strong} />
        <p className="mt-3 max-w-[56ch] font-inter text-[16px] leading-[1.6] text-ndm-muted">Packages marked with the gift come with a free Exosome treatment and two home care gifts.</p>
        <ul role="list" className="bx-wl mt-7">
          {groups.map((g) => {
            const on = opened.has(g.id);
            return (
              <li key={g.id} id={g.id} className={`bx-wg${on ? " is-open" : ""}`}>
                <Head level="g" d={g} count={g.count} low={g.low} open={on} toggle={() => flip(g.id)} />
                {on && (
                  <div className="bx-wn">
                    {g.items.map((t) => {
                      const up = opened.has(t.id);
                      return (
                        <div key={t.id} id={t.id} className="bx-wi">
                          <Head level="i" d={t} open={up} toggle={() => flip(t.id)} />
                          {up && <ul role="list" className="bx-wo">{t.opts.map((o) => <Package key={o.name} o={o} path={t.name} onGift={onGift} />)}</ul>}
                        </div>
                      );
                    })}
                    {g.opts.length > 0 && <ul role="list" className="bx-wo">{g.opts.map((o) => <Package key={o.name} o={o} path={g.name} onGift={onGift} />)}</ul>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-6 max-w-[80ch] font-inter text-[12.5px] leading-[1.6] text-ndm-muted">{w.fine}</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ the gift: bar and sheet */

/** The Exosome bar at the bottom of the screen: it stays while the list scrolls, and opens the gift sheet. */
const GiftBar = ({ show, onClick }: { show: boolean; onClick: () => void }) => (
  <button type="button" aria-haspopup="dialog" aria-label={GIFT_LABEL} onClick={onClick} className={`bx-gx${show ? " is-on" : ""}`} tabIndex={show ? 0 : -1}>
    <img src={withBase(VIALS)} alt="" width="50" height="50" decoding="async" />
    <span className="t">
      <b>Free <i>Exosome</i> treatment<span className="bx-gx-more"> + 2 gifts</span></b>
      <small>+ 2 gifts on packages with<IconGift /></small>
    </span>
    <span className="gold">{BOXING_GIFT.value}</span>
    <span className="up"><IconChevron /></span>
  </button>
);

function GiftSheet({ from, close, see }: { from: GiftFrom; close: () => void; see: () => void }) {
  const [closing, setClosing] = useState(false);
  const shut = (then?: () => void) => {
    if (closing) return;
    const done = () => { close(); then?.(); };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(max-width: 639px)").matches) return done();
    setClosing(true);
    window.setTimeout(done, 280);
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [close]);
  return (
    <div className={`bx-ovl${closing ? " is-closing" : ""}`} onClick={(e) => { if (e.target === e.currentTarget) shut(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="bx-pop-title" data-lenis-prevent className="bx-pop">
        <div className="bx-pop-in">
          <div className="bx-pop-hero">
            <div className="bx-pop-tx">
              <span className="bx-pop-eb"><IconFlame />Boxing Day gift</span>
              <h2 id="bx-pop-title" className="bx-pop-h"><span className="f">Free</span><i>Exosome</i><span className="r">treatment + 2 gifts</span></h2>
              <span className="bx-pop-v">{BOXING_GIFT.value}</span>
            </div>
            <div className="bx-pop-ph"><img src={withBase(HOURGLASS)} alt="The mesoestetic hourglass with the two Skinretin Xpert vials" loading="lazy" decoding="async" /></div>
          </div>
          <div className="bx-pop-body">
            <span className="bx-pop-l">{from.head ? "What you get with selected packages" : "What you get"}</span>
            <ul role="list" className="bx-pop-items">
              {BOXING_GIFT.items.map((g) => (
                <li key={g.name} className={`bx-pop-it${g.home ? " is-home" : ""}`}>
                  <img src={withBase(g.photo)} alt="" width="68" height="68" loading="lazy" decoding="async" style={{ objectPosition: g.pos }} />
                  <div className="mid"><span className="tg">{g.tag}</span><b>{g.name}</b><span className="d">{g.text}</span></div>
                  <div className="pv"><s>{g.value}</s><small>Free</small></div>
                </li>
              ))}
            </ul>
            <div className="bx-pop-foot">
              <p className="bx-pop-with">{from.head ? "Free with" : "Free with this package"}<b>{from.head ? from.label : `${from.label} · ${from.price}`}</b></p>
              <button type="button" onClick={() => (from.head ? shut(see) : shut())} className="bx-pop-cta">{from.head ? "See the packages" : "Back to the price list"}<span className="arr"><IconArrow /></span></button>
              <p className="bx-pop-terms">{BOXING_GIFT.terms}</p>
            </div>
          </div>
        </div>
        <button type="button" aria-label="Close" onClick={() => shut()} className="bx-pop-x"><IconCross /></button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the page */

export function BoxingDay({ groups, best }: { groups: BoxGroup[]; best: number }) {
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const [gift, setGift] = useState<GiftFrom | null>(null);
  const [past, setPast] = useState(false);
  /* the gift bar comes in once the hero's own buttons have left the screen */
  useOnScroll(() => { const cta = byId("v2-cta"); setPast(!!cta && cta.getBoundingClientRect().bottom < 0); });

  const flip = (id: string) => setOpened((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  /* "See the packages": opens the category or treatment the sheet was opened from, else goes to the list */
  const see = () => {
    const from = gift;
    if (from?.group) setOpened((s) => new Set([...s, from.group!, ...(from.item ? [from.item] : [])]));
    const el = (from?.item && byId(from.item)) || (from?.group && byId(from.group)) || null;
    if (el) requestAnimationFrame(() => scrollToY(el.getBoundingClientRect().top + window.scrollY - 76));
    else toList();
  };

  return (
    <Words.Provider value={BOXING_DAY}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:rounded-full focus:bg-ndm-deep focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <Header count={0} day="" />
      <main id="main" data-page="vip2-sale">
        <Hero best={best} openGift={() => setGift(ALL)} />
        <Clinic />
        <PriceList groups={groups} opened={opened} flip={flip} onGift={setGift} />
      </main>
      <Footer />
      <GiftBar show={past && !gift} onClick={() => setGift(ALL)} />
      {gift && <GiftSheet from={gift} close={() => setGift(null)} see={see} />}
    </Words.Provider>
  );
}
