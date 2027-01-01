"use client";

import { bogoNote } from "@/lib/price-book";
import { useEffect, useEffectEvent, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { InCart } from "@/components/cart/in-cart";
import { GiftTag } from "@/components/pricing/gift-tag";
import { ExtraRow, OptionRow } from "@/components/pricing/option-row";
import type { PriceListSale } from "@/components/pricing/price-list";
import { IconHalfProvider, OfferTag, SaleNameProvider } from "@/components/pricing/sale-tags";
import { IconArrow, IconBag, IconClose } from "@/components/ui/icons";
import { useCart } from "@/hooks/use-cart";
import { withBase, withBaseSrcSet } from "@/lib/base-path";
import { CART_MAX, cartKey, money, type CartLine } from "@/lib/cart";
import { byId } from "@/lib/dom";
import { firstShown, flyTo } from "@/lib/fly-to";
import { askOptions, itemPhoto, NEUTRAL_PHOTO, shopPlan, shortName, type ShopPhotos } from "@/lib/price-shop";
import type { PriceCategoryView, PriceItemView } from "@/lib/pricing-view";
import { lockScroll } from "@/lib/scroll-lock";
import { openCart } from "@/lib/site-events";

const Icon = ({ d, w = "1.6", size = 16 }: { d: string; w?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const PLUS = "M8 3v10M3 8h10";

/** A photo of the site or of WordPress: the site's own gets the folder the site is served from. */
const src = (url: string) => (url.startsWith("/") ? withBase(url) : url);

/**
 * The add button of one option: a round plus, which turns into the price list's quantity stepper once the option
 * is in the cart. Adding sends the small ticket into the cart count at the foot of the view.
 */
function PlusControl({ line, label }: { line: Omit<CartLine, "qty">; label: string }) {
  const cart = useCart();
  const q = cart.qtyOf(line.key);
  if (!q) {
    return (
      <button
        type="button"
        className="pcv-plus"
        aria-label={`Add ${label} to cart`}
        onClick={(e) => {
          cart.setQty(line, 1);
          flyTo(e.currentTarget, { name: line.name, price: `${money(line.price)}${line.unit ?? ""}`, target: () => firstShown(byId("pcv-cart-count")) });
        }}
      >
        <Icon d={PLUS} w="1.8" size={18} />
      </button>
    );
  }
  return (
    <div className="pr-qty" role="group" aria-label={`Quantity, ${label}`}>
      <button type="button" onClick={() => cart.setQty(line, q - 1)} aria-label={q === 1 ? `Remove ${label} from cart` : `One less, ${label}`}>
        <Icon d="M3 8h10" />
      </button>
      <output aria-live="polite">{q}</output>
      <button type="button" onClick={() => cart.setQty(line, Math.min(CART_MAX, q + 1))} disabled={q >= CART_MAX} aria-label={`One more, ${label}`}>
        <Icon d={PLUS} />
      </button>
    </div>
  );
}

const fromWords = (it: { from: number; fromUnit: string }) => `From ${money(it.from)}${it.fromUnit}`;

interface CategoryViewProps {
  cat: PriceCategoryView;
  photos: ShopPhotos;
  sale: PriceListSale | null;
  /** The treatment shown first (a search result); else the first of the category. */
  first?: number;
  onClose: () => void;
  /** The New Year Sale page: a package's gift tag opens that page's gift pop-up over this view, in place of a link to it. */
  onGift?: (label: string, price: string) => void;
}

/**
 * One category of the price list as its own view (the Pricing and New Year Sale pages on phones): its photo with the name, offer and "from"
 * price, a few words about it, the way to choose one of its treatments (round photos where the treatments have
 * photos, text buttons where they do not), and that treatment's options, each with the add button.
 * A full screen on phones, a card over the page from 768px. Drawn at the end of <body>.
 */
export function CategoryView({ cat, photos, sale, first, onClose, onGift }: CategoryViewProps) {
  const cart = useCart();
  const title = useId();
  const plan = useMemo(() => shopPlan(cat, photos), [cat, photos]);
  const start = first ?? plan.groups?.[0]?.items[0] ?? 0;
  const [sel, setSel] = useState(start);
  const [group, setGroup] = useState(() => Math.max(0, plan.groups?.findIndex((g) => g.items.includes(start)) ?? 0));
  const [solid, setSolid] = useState(false);
  const back = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const pick = useRef<HTMLElement>(null);
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    lockScroll(true);
    /* the cart panel, opened from here, frees the page when it closes: hold it still again while this view is open */
    const hold = new MutationObserver(() => {
      if (root.style.overflow !== "hidden") lockScroll(true);
    });
    hold.observe(root, { attributes: true, attributeFilter: ["style"] });
    const t = setTimeout(() => back.current?.focus({ preventScroll: true }), 80);
    const onKey = (e: KeyboardEvent) => {
      /* Escape closes the cart panel or the gift pop-up first when it is open over this view */
      if (e.key === "Escape" && !byId("cart-title")?.closest('[aria-hidden="false"]') && !e.defaultPrevented) close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      hold.disconnect();
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, []);

  const it: PriceItemView = cat.items[sel] ?? cat.items[0];
  const shown = plan.groups ? (plan.groups[group]?.items ?? []) : cat.items.map((_, i) => i);
  const many = cat.items.length > 1;
  const hero = photos.heroes[cat.id] ?? NEUTRAL_PHOTO;
  const gift = cat.items.some((x) => x.options.some((o) => o.gift));
  /* how many of a group's treatments are in the cart: the small count on its photo */
  const inCart = (items: number[]) => cart.lines.reduce((n, l) => n + (items.some((i) => cat.items[i].id === l.productId) ? l.qty : 0), 0);

  /* choosing a treatment brings its options into view when they sit further down (a long list of body areas) */
  const choose = (i: number) => {
    setSel(i);
    requestAnimationFrame(() => {
      const box = scroller.current;
      const el = pick.current;
      if (!box || !el) return;
      const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top;
      if (top < box.clientHeight * 0.45) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      box.scrollTo({ top: box.scrollTop + top - 76, behavior: still ? "auto" : "smooth" });
    });
  };

  const pickGroup = (g: number) => {
    setGroup(g);
    const items = plan.groups?.[g]?.items ?? [];
    if (!items.includes(sel) && items.length) setSel(items[0]);
  };

  return createPortal(
    /* the offer pills read as the list's do: no sale name, a star half beside a one-part offer */
    <SaleNameProvider shown={false}>
    <IconHalfProvider shown>
    <div className="pcv" data-shell="inner" data-lenis-prevent="">
      <div className="pcv-veil" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby={title} className="pcv-sheet">
        <div className={`pcv-bar ${solid ? "is-solid" : ""}`}>
          <button ref={back} type="button" onClick={onClose} className="pcv-back">
            <IconArrow size={15} className="rotate-180" />
            <span>All treatments</span>
          </button>
          <span className="pcv-bar-name" aria-hidden="true">
            {cat.name}
          </span>
          <button type="button" onClick={onClose} aria-label={`Close ${cat.name}`} className="pcv-x">
            <IconClose />
          </button>
        </div>

        <div ref={scroller} className="pcv-scroll" onScroll={(e) => setSolid(e.currentTarget.scrollTop > 130)}>
          <div className="pcv-hero">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(hero)} alt="" decoding="async" />
            <div className="pcv-hero-in">
              <div className="pcv-tags">
                <OfferTag offer={cat.offer} badge={cat.badge} coded={cat.coded} small />
                {gift && <GiftTag where={`selected ${cat.name} packages`} still />}
              </div>
              <h2 id={title} className="pcv-name">
                {cat.name}
              </h2>
              <p className="pcv-from">
                From <b>{money(cat.from)}</b>
                {cat.fromUnit}
              </p>
            </div>
          </div>

          <div className="pcv-body">
            {cat.blurb && <p className="pcv-blurb">{cat.blurb}</p>}

            {plan.groups && (
              <section aria-label={plan.askGroup}>
                <div className="pcv-q">
                  <h3>{plan.askGroup}</h3>
                </div>
                {plan.groupLook === "photos" ? (
                  <div className="pcv-circles" role="group" aria-label={plan.askGroup}>
                    {plan.groups.map((g, i) => {
                      const n = inCart(g.items);
                      return (
                        <button key={g.name} type="button" aria-pressed={i === group} onClick={() => pickGroup(i)} className="pcv-circle">
                          <i>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={src(g.photo ?? hero)} alt="" loading="lazy" decoding="async" />
                            {n > 0 && <em aria-label={`${n} in cart`}>{n}</em>}
                          </i>
                          <span>{g.name}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="pcv-tabs" role="group" aria-label={plan.askGroup}>
                    {plan.groups.map((g, i) => (
                      <button key={g.name} type="button" aria-pressed={i === group} onClick={() => pickGroup(i)} className="pcv-tab">
                        {g.name}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {many && shown.length > 1 && (
              <section aria-label={plan.askItem}>
                <div className="pcv-q">
                  <h3>{plan.askItem}</h3>
                  <small>
                    {shown.length} {plan.groups ? "in this group" : "treatments"}
                  </small>
                </div>
                {plan.itemLook === "photos" ? (
                  <div className="pcv-circles is-items" role="group" aria-label={plan.askItem}>
                    {shown.map((i) => {
                      const x = cat.items[i];
                      const pic = itemPhoto(x, cat, photos);
                      const name = shortName(x, cat);
                      return (
                        <button key={x.id} type="button" aria-pressed={i === sel} onClick={() => choose(i)} className="pcv-circle">
                          <i>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={src(pic.src)} srcSet={withBaseSrcSet(pic.srcSet) || undefined} sizes="80px" alt="" loading="lazy" decoding="async" />
                            <InCart products={[x.id]} brief />
                          </i>
                          <span>{name}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className={plan.itemLook === "rows" ? "pcv-rows" : "pcv-tiles"} role="group" aria-label={plan.askItem}>
                    {shown.map((i) => {
                      const x = cat.items[i];
                      return (
                        <button key={x.id} type="button" aria-pressed={i === sel} onClick={() => choose(i)} className="pcv-opt">
                          <span className="pcv-opt-name">
                            {plan.itemLook === "rows" ? x.name : shortName(x, cat)}
                            <InCart products={[x.id]} brief />
                          </span>
                          <span className="pcv-opt-from">{fromWords(x)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            <section ref={pick} className="pcv-pick" aria-live="polite">
              <div className="pcv-pick-head">
                <div className="min-w-0">
                  {many && <p className="pcv-pick-name">{it.name}</p>}
                  <h3 className="pcv-pick-ask">{askOptions(it)}</h3>
                  {it.note && <p className="pcv-pick-note">{it.note}</p>}
                </div>
                {many && <OfferTag offer={it.offer} badge={it.badge} coded={it.coded} small />}
              </div>
              <ul className="grid gap-2" role="list">
                {it.options.map((o) => {
                  const line = { key: cartKey(o.productId, o.variationId), cat: cat.name, name: it.name, label: o.label, price: o.price, was: o.was, unit: o.unit, free: bogoNote(o.tag, o.label) || undefined, productId: o.productId, variationId: o.variationId };
                  return (
                    <OptionRow
                      key={`${o.productId}:${o.variationId || o.label}`}
                      data={{ "data-product": o.productId, "data-variation": o.variationId || undefined }}
                      label={o.label}
                      price={o.price}
                      was={o.was}
                      code={sale ? o.code : undefined}
                      codeName={sale?.code}
                      codePercent={sale?.percent}
                      tag={o.tag}
                      unit={o.unit}
                      gift={o.gift ? <GiftTag where={`${it.name}, ${o.label}`} onClick={onGift && (() => onGift(`${it.name}, ${o.label}`, money(o.price)))} /> : undefined}
                      action={<PlusControl line={line} label={`${it.name}, ${o.label}`} />}
                    />
                  );
                })}
              </ul>
            </section>

            {cat.extras.length > 0 && (
              <ul className="pr-extras grid gap-2" role="list">
                {cat.extras.flatMap((x) =>
                  x.options.map((o) => {
                    const line = { key: cartKey(o.productId, o.variationId), cat: cat.name, name: x.name, label: o.label, price: o.price, was: 0, unit: "", productId: o.productId, variationId: o.variationId };
                    return (
                      <ExtraRow
                        key={`${x.id}:${o.variationId || o.label}`}
                        data={{ "data-product": o.productId, "data-variation": o.variationId || undefined }}
                        tag={x.tag}
                        name={x.name}
                        label={x.options.length > 1 ? o.label : ""}
                        note={x.note}
                        price={o.price}
                        action={<PlusControl line={line} label={x.options.length > 1 ? `${x.name}, ${o.label}` : x.name} />}
                      />
                    );
                  }),
                )}
              </ul>
            )}

            <p className="pcv-fine">Prices in CAD from the current NewDermaMed price list and subject to change. Your final price is confirmed at your free consultation. Individual results may vary.</p>
          </div>
        </div>

        {cart.count > 0 && (
          <div className="pcv-foot">
            <span className="pcv-foot-bag">
              <IconBag size={20} />
              <span id="pcv-cart-count">{cart.count}</span>
            </span>
            <span className="pcv-foot-sum">
              <span>
                {cart.count} {cart.count === 1 ? "item" : "items"} in your cart
              </span>
              <b>{money(cart.total)}</b>
            </span>
            <button type="button" onClick={openCart} className="btn btn-buy h-11 px-5 text-[14px]">
              <span>View cart</span>
            </button>
          </div>
        )}
      </div>
    </div>
    </IconHalfProvider>
    </SaleNameProvider>,
    document.body,
  );
}
