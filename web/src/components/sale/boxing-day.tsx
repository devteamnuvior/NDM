"use client";
/* eslint-disable @next/next/no-img-element -- the page's photos are plain images, as on /holiday-sale */

/*
 * The Boxing Day page (/boxing-day, user, 2026-12-23), a review build, in Pooria's revision of 2026-12-24 (the
 * prototype's boxing-day-ali-v2.html, src/build_boxing_day_2.py): velvet green and gold, "$512 free" as the header's
 * figure beside the explainer film, a section that shows the gift in two panels, a "+ $512 FREE" badge on the
 * packages that include it and the gift pop-up as three slides. The header, "See our clinics" with the awards and the
 * footer are the Holiday Sale page's own (components/sale/vip-sale-v2.tsx).
 * The prices shown are a copy of the team's sheet; Add to cart puts the package's WooCommerce line in the site's cart
 * (user, 2026-12-24), where the name and the price are WooCommerce's own.
 */
import { createContext, useContext, useEffect, useRef, useState, type MouseEvent } from "react";
import { Clinic, Footer, Header, Tag, Title, Words } from "@/components/sale/vip-sale-v2";
import { boxingLine, BOXING_DATES, BOXING_DAY, BOXING_FILM, BOXING_GIFT, BOXING_HERO, type BoxGroup, type BoxItem, type BoxOpt } from "@/config/boxing-day";
import { CLINICS } from "@/config/site";
import type { SaleWords } from "@/config/vip-sale-v2";
import { withBase } from "@/lib/base-path";
import dynamic from "next/dynamic";
import { OfferWords } from "@/components/black-friday/offer-words";
import { CartPill } from "@/components/cart/cart-pill";
import { InCart } from "@/components/cart/in-cart";
import { QtyControl } from "@/components/cart/qty-control";
import { BeginWithYou } from "@/components/ui/begin-with-you";
import { JumpMenu } from "@/components/pricing/jump-menu";
import { SaleTagsProvider, type SaleTagsValue } from "@/components/pricing/sale-tags";
import { IconArrow, IconSearch } from "@/components/ui/icons";
import { useMedia } from "@/hooks/use-media";
import { priceJumpOffset } from "@/lib/price-jump";
import { cartKey, checkCart } from "@/lib/cart";
import { byId } from "@/lib/dom";
import { groupId, treatmentId } from "@/lib/new-year";
import type { ShopPhotos } from "@/lib/price-shop";
import type { PriceCategoryView } from "@/lib/pricing-view";
import { lockScroll } from "@/lib/scroll-lock";
import { OPEN_CART_EVENT } from "@/lib/site-events";
import { optimized, optimizedSrcSet } from "@/lib/optimized-image";
import { scrollToY } from "@/lib/smooth-scroll";

/** A category as its own view on phones, the Pricing page's own (user, 2027-01-01). */
const CategoryView = dynamic(() => import("@/components/pricing/category-view").then((m) => m.CategoryView), { ssr: false });
const CartDrawer = dynamic(() => import("@/components/cart/cart-drawer").then((m) => m.CartDrawer), { ssr: false });

/** The clinic from the street, the Holiday Sale hero's photo. */
const PHOTO = { src: "/assets/hero/clinic-exterior.jpg", width: 1536, height: 1024 };
const VIALS = "/assets/boxing-day/vials.jpg";
const GIFT_LABEL = `${BOXING_GIFT.label}, ${BOXING_GIFT.value}. See what you get`;

/**
 * What differs between the sales that use this page (Boxing Day, and since 2027-01-01 the New Year Sale, user): the
 * words, the line above the price list, the hero's buttons and figure, the explainer film (none: the hero shows the
 * clinic photo alone) and the sale's name.
 */
export interface BoxSale {
  name: string;
  words: SaleWords;
  dates: string;
  hero: { button: string; gift: string };
  film: { src: string; poster: string } | null;
  /** The hero's first figure: "up to N% off" or "buy 1 get 1 free". */
  lead: "percent" | "bogo";
  /** Two fireworks behind the header's words. */
  pictures?: { gold: string; blue: string };
}
/** What a category's own view on phones is drawn from; a list without it (Boxing Day's typed copy) folds open everywhere. */
export interface BoxShop {
  categories: PriceCategoryView[];
  photos: ShopPhotos;
  tags: SaleTagsValue;
}
const BOXING: BoxSale = { name: "Boxing Day", words: BOXING_DAY, dates: BOXING_DATES, hero: BOXING_HERO, film: BOXING_FILM, lead: "percent" };
const SaleCtx = createContext<BoxSale>(BOXING);
const useSale = () => useContext(SaleCtx);

/** What the gift sheet was opened from: the whole sale, a category or treatment (`head`), or one package. */
type GiftFrom = { head: boolean; label: string; price?: string; group?: string; item?: string };

const toId = (id: string) => (e?: MouseEvent) => {
  const el = byId(id);
  if (!el) return;
  e?.preventDefault();
  scrollToY(el.getBoundingClientRect().top + window.scrollY - (id === "gift" ? 64 : 76));
};
const toList = toId("vip-list");
const toGift = toId("gift");

/* ------------------------------------------------------------------ icons */

const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const IconGift = () => <svg {...svg} strokeWidth="2"><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" /></svg>;
const IconFlame = () => <svg {...svg} strokeWidth="2"><path d="M12 3c1 3-1.5 5-3 7.2C7.8 12 7 13.4 7 15a5 5 0 0 0 10 0c0-2-1-3.6-2-5-.4 1-1 1.6-2 2 .6-3 0-6-1-9z" /></svg>;
const IconChevron = () => <svg {...svg} strokeWidth="3"><path d="M9 6l6 6-6 6" /></svg>;
const IconClinic = () => <svg {...svg} strokeWidth="1.8"><path d="M4 21V6.5L12 3l8 3.5V21" /><path d="M2.5 21h19M9.5 21v-4.5h5V21M12 7.5v5M9.5 10h5" /></svg>;
const IconHome = () => <svg {...svg} strokeWidth="1.8"><path d="M3.5 11 12 4l8.5 7" /><path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20" /></svg>;
const IconNext = () => <svg {...svg} strokeWidth="2.6"><path d="M9 6l6 6-6 6" /></svg>;
const IconPlay = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z" /></svg>;
/** The pointer that comes to the gift badge and clicks (its two parts move in styles/boxing-day.css). */
const IconCursor = () => (
  <svg {...svg} strokeWidth="2.2">
    <g className="r"><path d="M14 4.1 12 6M5.1 8l-2.9-.8M6 12l-1.9 2M7.2 2.2 8 5.1" /></g>
    <path className="p" fill="currentColor" d="M9.04 9.69a.5.5 0 0 1 .65-.65l11 4.5a.5.5 0 0 1-.07.95l-4.35 1.04a1 1 0 0 0-.74.74l-1.04 4.35a.5.5 0 0 1-.95.07z" />
  </svg>
);
const IconMuted = () => <svg {...svg} strokeWidth="2.2"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" stroke="none" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></svg>;
const IconCross = () => <svg {...svg} strokeWidth="2.6"><path d="M6 6l12 12M18 6L6 18" /></svg>;

/* ------------------------------------------------------------------ hero */

/** The explainer film: its cover is one large button; the film is asked for on the click only, plays with sound and
 *  goes back to its cover at the end. */
function Film() {
  const { film: f, name } = useSale();
  const [on, setOn] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  const play = () => { setOn(true); const v = film.current; if (v) { v.focus(); v.play().catch(() => {}); } };
  const ended = () => { if (document.fullscreenElement) void document.exitFullscreen(); film.current?.load(); setOn(false); };
  if (!f) return null;
  return (
    <div className="g5-video">
      <video ref={film} src={withBase(f.src)} poster={withBase(f.poster)} controls={on} playsInline preload="none" onEnded={ended} aria-label={`The ${name} offer explained`} />
      {!on && <button type="button" onClick={play} className="g5-play g5-play-mid" aria-label={`Play the ${name} offer video`}><span><IconPlay /></span></button>}
    </div>
  );
}

/** The link "/boxing-day?video=1" (user, 2026-12-25): the page opens with the explainer film over the whole window,
 *  playing. Close, Escape or the film's end stops it and shows the page. A browser that refuses sound before the
 *  visitor's first tap gets the film muted with a "Tap for sound" button. */
function FilmFirst() {
  const { film: f, name } = useSale();
  const [on, setOn] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  const x = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    /* the address is the browser's, so it is read after the page is in place */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (f && new URLSearchParams(window.location.search).has("video")) setOn(true);
  }, [f]);
  const close = () => {
    film.current?.pause();
    setOn(false);
    /* the address loses "video", so a reload or a shared link shows the page itself */
    const url = new URL(window.location.href);
    url.searchParams.delete("video");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  };
  const closeRef = useRef(close);
  useEffect(() => { closeRef.current = close; });
  useEffect(() => {
    if (!on) return;
    lockScroll(true);
    x.current?.focus();
    const v = film.current;
    if (v) v.play().catch(() => { v.muted = true; setQuiet(true); v.play().catch(() => {}); });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); lockScroll(false); };
  }, [on]);
  if (!on || !f) return null;
  const sound = () => { const v = film.current; if (v) { v.muted = false; void v.play().catch(() => {}); } setQuiet(false); };
  return (
    <div role="dialog" aria-modal="true" aria-label={`The ${name} offer explained`} data-lenis-prevent className="bx-first">
      {/* the two buttons have a bar of their own above the film (user, 2026-12-26): over the film they covered the
          phone player's own sound and full-screen buttons */}
      <div className="bx-first-bar">
        {quiet ? <button type="button" onClick={sound} className="bx-first-sound"><IconMuted /><span>Tap for sound</span></button> : <span />}
        <button ref={x} type="button" onClick={close} className="bx-first-x" aria-label="Close the video"><IconCross /><span>Close</span></button>
      </div>
      <video ref={film} src={withBase(f.src)} poster={withBase(f.poster)} controls playsInline preload="auto" onEnded={close} onVolumeChange={(e) => { if (!e.currentTarget.muted) setQuiet(false); }} />
    </div>
  );
}

function Hero({ best }: { best: number }) {
  const sale = useSale();
  const h = sale.hero;
  return (
    <section aria-labelledby="v2-title" className={`vip-hero bx-hero relative isolate overflow-hidden text-white${sale.film ? "" : " is-nofilm"}`}>
      <img src={optimized(PHOTO.src, 1080)} srcSet={optimizedSrcSet(PHOTO.src, [640, 828, 1080, 1920]) || undefined} sizes="(min-width: 1024px) 60vw, 100vw" width={PHOTO.width} height={PHOTO.height} alt="" fetchPriority="high" className="vip-hero-pic absolute right-0 top-0 -z-10 h-[46%] w-full object-cover object-[58%_50%] lg:h-full lg:w-[60%]" />
      {sale.pictures && (
        <span className="ny-sky" aria-hidden="true">
          <img src={withBase(sale.pictures.gold)} width={820} height={820} alt="" decoding="async" className="is-gold" />
          <img src={withBase(sale.pictures.blue)} width={560} height={560} alt="" decoding="async" className="is-blue" />
        </span>
      )}
      <div className="vip-hero-in mx-auto grid max-w-[1280px] gap-8 px-[var(--gx)] pb-[clamp(34px,4.4vw,60px)] pt-[clamp(26px,4.4vw,60px)] lg:grid-cols-[minmax(0,1.06fr)_minmax(0,.94fr)] lg:items-center lg:gap-12">
        <div>
          <h1 id="v2-title" className="font-aeonik font-normal text-white">
            <span className="block text-[clamp(46px,5.6vw,76px)] leading-none tracking-[-0.02em]">{sale.words.page.heading[0]} <span className="tt-strong v2-shine">{sale.words.page.heading[1]}</span></span>
            {sale.lead === "bogo" && <BeginWithYou className="mt-3 text-[clamp(18px,1.7vw,24px)]" />}
            {/* the two offers side by side (user, 2026-12-24): "up to 70% off" and "+ $512 free"; on phones one under the other */}
            <span className={`g9-row${sale.lead === "bogo" ? " is-even" : ""}`}>
              {sale.lead === "bogo" ? (
                /* the January Edit (user, 2027-01-01): "Buy 1 get 1 free" in the figure's place, every word of both offers in one size */
                <span className="g9-part g9-lead">
                  <b className="v2-gold g5-big g9-num">Buy 1 get 1</b>
                  <span className="tt-strong g5-free g9-word text-white">free</span>
                </span>
              ) : (
                <span className="g9-part g9-lead">
                  <small className="g9-up">up to</small>
                  <b className="v2-gold g5-big g9-num">{best}%</b>
                  <span className="tt-strong g5-free g9-word text-white">off</span>
                </span>
              )}
              <span className="g9-part">
                <span className="g9-plus" aria-hidden="true">+</span>
                <span className="sr-only">plus </span>
                <b className="v2-gold g5-big g9-num">{BOXING_GIFT.total}</b>
                <span className="tt-strong g5-free g9-word text-white">free</span>
              </span>
            </span>
          </h1>
          <p className="g5-with">gift with selected packages</p>
          <p className="g5-sub"><span>1 Exosome <b>clinic treatment</b></span> <span>+ 2 <b>home care gifts</b></span></p>
          <div id="v2-cta" className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3.5">
            <a href="#vip-list" onClick={toList} className="btn bfd-cta h-[54px] px-8 text-[16.5px] font-semibold max-sm:w-full">{h.button}</a>
            <a href="#gift" onClick={toGift} className="bx-ghost g5-ghost max-sm:w-full">{h.gift}</a>
          </div>
        </div>
        <Film />
      </div>
      <Facts />
    </section>
  );
}

/* ------------------------------------------------------------------ the gift, in two panels */

const Free = ({ value }: { value: string }) => <span className="g6-pr"><s>{value}</s><em>Free</em></span>;

/** "What’s inside your free $512 gift?": the clinic's part and the two for home, right after the header. */
function GiftSection() {
  const [clinic, ...home] = BOXING_GIFT.items;
  return (
    <section id="gift" aria-labelledby="g6-title" className="g6">
      <div className="g6-in">
        <h2 id="g6-title">What’s inside <span>your free {BOXING_GIFT.total} gift?</span></h2>
        <div className="g6-pair">
          <div className="g6-p is-clinic">
            <span className="ph"><img src={optimized(clinic.photo, 828)} alt={clinic.alt} loading="lazy" decoding="async" /></span>
            <div className="tx">
              <h3><IconClinic />{clinic.where}</h3>
              <p className="nm">{clinic.name}</p>
              <p className="d">{clinic.short}</p>
              <Free value={clinic.value} />
            </div>
          </div>
          <div className="g6-p is-home">
            <h3><IconHome />Home care</h3>
            <ul role="list">
              {home.map((g) => (
                <li key={g.key}><span className={`ph${g.key === "oxy-on" ? " is-oxy" : ""}`}><img src={withBase(g.photo)} alt={g.alt} loading="lazy" decoding="async" /></span><span className="tx"><b>{g.count} {g.name}</b><Free value={g.value} /></span></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="g6-foot"><a href="#vip-list" onClick={toList} className="g6-cta">See packages with the gift</a></div>
      </div>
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
  const s = useSale().words.strip;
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

/** The gift on a package or a heading: a badge of its own beside the offer's, the whole of it one button that opens
 *  the pop-up. */
const GiftTag = ({ where, onClick }: { where: string; onClick: () => void }) => (
  <button type="button" aria-haspopup="dialog" aria-label={`${BOXING_GIFT.total} free gift with ${where}: an Exosome treatment in clinic and 2 home care gifts. See the gift`} onClick={onClick} className="bx-gs g6-tag">
    <span className="a">+ {BOXING_GIFT.total} FREE</span><span className="b">See gift<IconCursor /></span>
  </button>
);

/** "$1018.50" -> 1018.5: only the first figure the cart shows until WooCommerce answers with its own. */
const amount = (text: string): number => Number((text.replace(/,/g, "").match(/[\d.]+/) ?? ["0"])[0]);

function Package({ o, path, cat, line: found, onGift }: { o: BoxOpt; path: string; cat: string; line: { productId: number; variationId: number } | null; onGift: (from: GiftFrom) => void }) {
  /* the line goes in with its WooCommerce IDs; after a change the cart asks WooCommerce for its name and price (lib/cart.ts).
     A list read from WooCommerce (the New Year Sale) carries the line itself, with WooCommerce's own option name and prices. */
  const line = o.line ?? found;
  const cartLine = line && { key: cartKey(line.productId, line.variationId), cat, name: path, label: o.line?.label ?? o.name, price: o.line?.price ?? amount(o.now), was: o.line ? o.line.was || undefined : o.was ? amount(o.was) : undefined, free: o.line?.free, productId: line.productId, variationId: line.variationId };
  const open = () => onGift({ head: false, label: `${path}, ${o.name}`, price: o.now });
  /* a package with no offer of its own needs no tag: the gift badge beside it says it */
  const tag = (o.a || o.b) && <Badge a={o.a} b={o.b} gift={o.gift} />;
  return (
    <li className={`bx-wc${o.feat ? " is-feat" : ""}`}>
      <div className="bx-ca">
        <span className="bx-cn">{o.name}</span>
        {o.per && <span className="bx-cp">{o.per}</span>}
        {(o.a || o.b || o.gift) && <div className="bx-cb">{tag}{o.gift && <GiftTag where="this package" onClick={open} />}</div>}
      </div>
      <div className="bx-cz">{o.was && <s>{o.was}</s>}<b className={o.was ? "is-sale" : ""}>{o.now}</b>{o.save && (o.gift ? <small className="g6-save">{o.save} <span>+ {BOXING_GIFT.total}</span></small> : <small>{o.save}</small>)}</div>
      {/* the Pricing page's own control (user, 2026-12-24): Add to cart flies a ticket into the cart bar, then it is a quantity stepper */}
      {cartLine && <div className="bx-cu bx-cq" onClick={() => window.setTimeout(() => void checkCart(), 0)}><QtyControl line={cartLine} label={`${path}, ${o.name}`} fly /></div>}
    </li>
  );
}

/** The WooCommerce products a category or treatment of the list holds. */
const productsIn = (d: BoxGroup | BoxItem): number[] => [...new Set([...d.opts, ...("items" in d ? d.items.flatMap((t) => t.opts) : [])].flatMap((o) => (o.line ? [o.line.productId] : [])))];

function Head({ level, d, count, low, open, toggle, onGift, view = false }: { /** A tap opens the category's own view: an arrow in place of the plus. */ view?: boolean; level: "g" | "i"; d: BoxGroup | BoxItem; count?: string; low?: string; open: boolean; toggle: () => void; onGift: () => void }) {
  const Name = level === "g" ? "h3" : "h4";
  return (
    <div className={`bx-wh is-${level}`} onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) toggle(); }}>
      <div className="bx-wtop">{count && <span className="bx-ct">{count}</span>}</div>
      <Name className="bx-nm">{d.name}</Name>
      <InCart products={productsIn(d)} className="bx-in" />
      {"sub" in d && d.sub && <span className="bx-sb2">{d.sub}</span>}
      <div className="bx-mt">{d.gift ? <span className="g8-two"><Badge a={d.a} b={d.b} gift /><GiftTag where="selected packages" onClick={onGift} /></span> : <Badge a={d.a} b={d.b} />}<Price was={d.was} now={d.now} unit={d.unit} low={low} /></div>
      {view ? (
        <button type="button" aria-haspopup="dialog" aria-label={`Open ${d.name}`} onClick={toggle} className="bx-wt is-view"><IconArrow size={14} /></button>
      ) : (
        <button type="button" aria-expanded={open} aria-label={`Show or hide ${d.name}`} onClick={toggle} className="bx-wt" />
      )}
    </div>
  );
}

function PriceList({ groups, opened, flip, show, onGift, onView }: { /** Phones: a category opens as its own view, on the treatment a search found. */ onView?: (id: string, item?: string) => void; groups: BoxGroup[]; opened: Set<string>; flip: (id: string) => void; show: (id: string) => void; onGift: (from: GiftFrom) => void }) {
  const sale = useSale();
  const w = sale.words.list;
  const all: GiftFrom = { head: true, label: `selected ${sale.name} packages` };
  /* the Pricing page's search box and "Jump to a treatment" bar (user, 2027-01-01): the search narrows the list to the
     treatments whose name, note or category holds the words; a category it found is open until it is closed by hand */
  const [query, setQuery] = useState("");
  const [shut, setShut] = useState<Set<string>>(() => new Set());
  const q = query.trim().toLowerCase();
  const search = (value: string) => {
    setQuery(value);
    setShut(new Set());
  };
  const found = q
    ? groups
        .map((g) => {
          const items = g.items.filter((t) => `${g.name} ${t.name} ${t.sub ?? ""}`.toLowerCase().includes(q));
          /* the heading counts what the search found, as on the Pricing page */
          return { g: { ...g, items, count: g.items.length ? `${items.length} ${items.length === 1 ? "match" : "matches"}` : g.count }, hits: g.items.length ? items.length : g.name.toLowerCase().includes(q) ? 1 : 0 };
        })
        .filter((r) => r.hits)
    : null;
  const hitCount = found ? found.reduce((n, r) => n + r.hits, 0) : 0;
  const total = groups.reduce((n, g) => n + (g.items.length || 1), 0);
  const shown = found ? found.map((r) => r.g) : groups;
  const jump = (id: string) => {
    if (onView) onView(id);
    else show(id);
    requestAnimationFrame(() => {
      const el = byId(id);
      if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - priceJumpOffset());
    });
  };
  return (
    <section id="vip-list" aria-labelledby="bx-list-title" className="bx-sec scroll-mt-[64px] px-[var(--gx)] pb-[clamp(60px,8vw,110px)] pt-[clamp(44px,6vw,84px)] text-ndm-ink">
      <div className="mx-auto max-w-[1180px]">
        <Tag>{sale.dates}</Tag>
        <Title id="bx-list-title" lead={w.lead} strong={w.strong} />
        <p className="mt-3 max-w-[56ch] font-inter text-[16px] leading-[1.6] text-ndm-muted">Packages marked “+ {BOXING_GIFT.total} free” include a free gift: an Exosome treatment in clinic and two home care gifts.</p>
        {/* a list read from WooCommerce that could not be read: no price is shown rather than one that cannot be vouched for */}
        {groups.length === 0 && <p role="status" className="mt-7 max-w-[56ch] rounded-2xl bg-white p-6 font-inter text-[16px] leading-[1.6] text-ndm-ink shadow-[0_0_0_1px_rgba(27,36,43,.08)]">The price list could not be loaded just now. Please try again in a moment, or call either clinic and we will help you.</p>}
        {groups.length > 0 && (
          <label className="relative mt-7 block max-w-[560px]">
            <span className="sr-only">Search treatments</span>
            <IconSearch size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ndm-muted" />
            <input
              id="prices-search"
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder={`Search ${total} treatments`}
              className="h-14 w-full rounded-full border border-ndm-ink/10 bg-white pr-5 pl-12 font-inter text-[15px] text-ndm-ink outline-hidden transition placeholder:text-[#8A949B] focus:border-ndm-ink/40 focus:ring-4 focus:ring-ndm-ink/10"
            />
          </label>
        )}
        {/* the bar is sticky inside this box, so it lets go where the list ends */}
        <div className="bx-jump mt-[clamp(32px,4vw,52px)]">
        {found && (
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5">
            <p className="font-aeonik text-[clamp(22px,2vw,28px)] leading-[1.15] tracking-[-0.02em] text-ndm-ink" aria-live="polite">
              {hitCount ? `${hitCount} ${hitCount === 1 ? "treatment matches" : "treatments match"} “${query.trim()}”` : `No treatments match “${query.trim()}”`}
            </p>
            <button type="button" onClick={() => search("")} className="font-inter text-[14px] text-ndm-ink underline underline-offset-4">
              Clear search
            </button>
          </div>
        )}
        {found && !hitCount && <p className="font-inter text-[15px] text-ndm-muted">Try another name, or ask our team at your free consultation.</p>}
        {!found && groups.length > 0 && <JumpMenu categories={groups.map((g) => ({ id: g.id, name: g.name, from: g.now, fromUnit: g.unit ? ` ${g.unit.trim()}` : "", products: productsIn(g) }))} onPick={jump} reveal={false} />}
        <ul role="list" className="bx-wl">
          {shown.map((g) => {
            const on = !onView && (q ? !shut.has(g.id) : opened.has(g.id));
            const toggle = () => onView ? onView(g.id, q ? (g.items.find((t) => t.name.toLowerCase().includes(q)) ?? g.items[0])?.id : undefined) : (q ? setShut((s) => { const n = new Set(s); if (n.has(g.id)) n.delete(g.id); else n.add(g.id); return n; }) : flip(g.id));
            return (
              <li key={g.id} id={g.id} className={`bx-wg${on ? " is-open" : ""}`}>
                <Head level="g" d={g} count={g.count} low={g.low} view={!!onView} open={on} toggle={toggle} onGift={() => onGift({ ...all, group: g.id })} />
                {on && (
                  <div className="bx-wn">
                    {g.items.map((t) => {
                      const up = opened.has(t.id);
                      return (
                        <div key={t.id} id={t.id} className="bx-wi">
                          <Head level="i" d={t} open={up} toggle={() => flip(t.id)} onGift={() => onGift({ ...all, group: g.id, item: t.id })} />
                          {up && <ul role="list" className="bx-wo">{t.opts.map((o) => <Package key={o.name} o={o} path={t.name} cat={g.name} line={boxingLine(g.id, t.id, o.name)} onGift={onGift} />)}</ul>}
                        </div>
                      );
                    })}
                    {g.opts.length > 0 && <ul role="list" className="bx-wo">{g.opts.map((o) => <Package key={o.name} o={o} path={g.name} cat={g.name} line={boxingLine(g.id, "", o.name)} onGift={onGift} />)}</ul>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        </div>
        <p className="mt-6 max-w-[80ch] font-inter text-[12.5px] leading-[1.6] text-ndm-muted">{w.fine}</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ the gift: bar and sheet */

/** The Exosome bar at the bottom of the screen: always there, and it opens the gift pop-up. */
const GiftBar = ({ onClick, offer }: { onClick: () => void; /** The offer's words, as on the site's own handle, in place of the gift's. */ offer: boolean }) => (
  <button type="button" aria-haspopup="dialog" aria-label={offer ? undefined : GIFT_LABEL} onClick={onClick} className="bx-gx is-on">
    <img src={withBase(VIALS)} alt="" width="50" height="50" decoding="async" />
    {offer ? <OfferWords /> : <><span className="t">
      <b>Free <i>Exosome</i> treatment<span className="bx-gx-more"> + 2 home care gifts</span></b>
      <small>+ 2 gifts with selected packages</small>
    </span>
    <span className="gold">{BOXING_GIFT.value}</span></>}
    <span className="up"><IconChevron /></span>
  </button>
);

/** The gift pop-up: three slides, one gift each, first to last without a loop (bars, arrows, swipe, arrow keys). */
function GiftSheet({ from, close, see }: { from: GiftFrom; close: () => void; see: () => void }) {
  const [closing, setClosing] = useState(false);
  const [at, setAt] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const slides = BOXING_GIFT.items;
  const shut = (then?: () => void) => {
    if (closing) return;
    const done = () => { close(); then?.(); };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(max-width: 639px)").matches) return done();
    setClosing(true);
    window.setTimeout(done, 280);
  };
  const go = (k: number) => {
    const el = track.current;
    if (!el) return;
    const cards = el.children as HTMLCollectionOf<HTMLElement>;
    const to = Math.max(0, Math.min(cards.length - 1, k));
    el.scrollTo({ left: cards[to].offsetLeft - cards[0].offsetLeft, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const scrolled = () => {
    const el = track.current;
    if (!el || el.children.length < 2) return;
    const cards = el.children as HTMLCollectionOf<HTMLElement>;
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    if (step) setAt(Math.max(0, Math.min(cards.length - 1, Math.round(el.scrollLeft / step))));
  };
  const goRef = useRef(go);
  const atRef = useRef(at);
  useEffect(() => { goRef.current = go; atRef.current = at; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      /* marked as handled, so a category's view under this pop-up stays open */
      if (e.key === "Escape") { e.preventDefault(); close(); }
      if (e.key === "ArrowRight") { e.preventDefault(); goRef.current(atRef.current + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goRef.current(atRef.current - 1); }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [close]);
  return (
    <div className={`bx-ovl${closing ? " is-closing" : ""}`} onClick={(e) => { if (e.target === e.currentTarget) shut(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="bx-pop-title" data-lenis-prevent className="bx-pop is-slides">
        <div className="g7">
          <h2 id="bx-pop-title">Your free gift <span>{BOXING_GIFT.value}</span></h2>
          <ul role="list" ref={track} onScroll={scrolled} className="g7-track" tabIndex={0} aria-label="The three parts of the gift">
            {slides.map((g, k) => (
              <li key={g.key} className={`g7-s ${g.home ? "is-home" : "is-clinic"}`} aria-label={`${k + 1} of ${slides.length}`} inert={k !== at}>
                <span className={`ph is-${g.key}`}><img src={g.home ? withBase(g.photo) : optimized(g.photo, 828)} alt="" loading="lazy" decoding="async" /></span>
                <div className="tx">
                  <p className="wh">{g.home ? <IconHome /> : <IconClinic />}{g.where}</p>
                  <h3>{g.count} {g.name}</h3>
                  <p className="d">{g.text}</p>
                  <Free value={g.value} />
                </div>
              </li>
            ))}
          </ul>
          <div className="g7-nav">
            <span className="n" aria-live="polite">{at + 1} of {slides.length}</span>
            <div className="dots">{slides.map((g, k) => <button key={g.key} type="button" aria-label={`Gift ${k + 1} of ${slides.length}`} aria-current={k === at} onClick={() => go(k)} />)}</div>
            <button type="button" className="ar is-prev" aria-label="Previous gift" disabled={at === 0} onClick={() => go(at - 1)}><IconNext /></button>
            <button type="button" className="ar is-next" aria-label="Next gift" disabled={at === slides.length - 1} onClick={() => go(at + 1)}><IconNext /></button>
          </div>
          <div className="g7-f">
            <div><p className="bx-pop-with">{from.head ? "Free with" : "Free with this package"}<b>{from.head ? from.label : `${from.label} · ${from.price}`}</b></p></div>
            <button type="button" onClick={() => (from.head ? shut(see) : shut())} className="bx-pop-cta">{from.head ? "See the packages" : "Back to the price list"}</button>
          </div>
        </div>
        <button type="button" aria-label="Close" onClick={() => shut()} className="bx-pop-x"><IconCross /></button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the page */

export function BoxingDay({ groups, best, sale = BOXING, shop }: { groups: BoxGroup[]; best: number; sale?: BoxSale; shop?: BoxShop }) {
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const [gift, setGift] = useState<GiftFrom | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartUsed, setCartUsed] = useState(false);
  useEffect(() => {
    lockScroll(cartOpen);
    return () => lockScroll(false);
  }, [cartOpen]);

  /* phones: the category open as its own view, and the treatment it starts on */
  const phone = useMedia("(max-width:767px)");
  const [view, setView] = useState<{ id: string; first?: number } | null>(null);
  const shown = view && shop?.categories.find((c) => groupId(c.id) === view.id);
  const openView = (id: string, item?: string) => {
    const c = shop?.categories.find((x) => groupId(x.id) === id);
    const first = item && c ? c.items.findIndex((it) => treatmentId(c.id, it.id) === item) : -1;
    setView({ id, first: first >= 0 ? first : undefined });
  };
  const openCart = () => {
    setCartUsed(true);
    setCartOpen(true);
  };
  /* "View cart" at the foot of a category's view */
  useEffect(() => {
    const on = () => {
      setCartUsed(true);
      setCartOpen(true);
    };
    window.addEventListener(OPEN_CART_EVENT, on);
    return () => window.removeEventListener(OPEN_CART_EVENT, on);
  }, []);

  const flip = (id: string) => setOpened((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const show = (id: string) => setOpened((s) => (s.has(id) ? s : new Set([...s, id])));
  /* "See the packages": opens the category or treatment the sheet was opened from, else goes to the list */
  const see = () => {
    const from = gift;
    if (from?.group && shop && phone) return openView(from.group, from.item);
    if (from?.group) setOpened((s) => new Set([...s, from.group!, ...(from.item ? [from.item] : [])]));
    const el = (from?.item && byId(from.item)) || (from?.group && byId(from.group)) || null;
    if (el) requestAnimationFrame(() => scrollToY(el.getBoundingClientRect().top + window.scrollY - 76));
    else toList();
  };

  return (
    <SaleCtx value={sale}>
    <Words.Provider value={sale.words}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:rounded-full focus:bg-ndm-deep focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <Header count={0} day="" />
      <main id="main" data-page="vip2-sale">
        <Hero best={best} />
        <GiftSection />
        <Clinic />
        <PriceList groups={groups} opened={opened} flip={flip} show={show} onGift={setGift} onView={shop && phone ? openView : undefined} />
      </main>
      <Footer />
      <GiftBar offer={sale.lead === "bogo"} onClick={() => setGift({ head: true, label: `selected ${sale.name} packages` })} />
      {/* the site's floating cart bar and the cart panel it opens from the right, as on the Pricing page (user, 2026-12-24) */}
      {cartUsed && <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} shell="boxing" />}
      <CartPill onOpen={openCart} hidden={!!gift || cartOpen || !!shown} />
      {shop && shown && (
        <SaleTagsProvider value={shop.tags}>
          <CategoryView key={shown.id} cat={shown} photos={shop.photos} sale={null} first={view?.first} onClose={() => setView(null)} onGift={(label, price) => setGift({ head: false, label, price })} />
        </SaleTagsProvider>
      )}
      {gift && <GiftSheet from={gift} close={() => setGift(null)} see={see} />}
      <FilmFirst />
    </Words.Provider>
    </SaleCtx>
  );
}
