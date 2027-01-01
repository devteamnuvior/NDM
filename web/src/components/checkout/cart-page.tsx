"use client";

import { QtyControl } from "@/components/cart/qty-control";
import { Button } from "@/components/ui/button";
import { IconBag, IconCheckBadge } from "@/components/ui/icons";
import { ACTIONS } from "@/config/routes";
import { useCart } from "@/hooks/use-cart";
import { money, type CartLine } from "@/lib/cart";
import { cartGroups } from "@/lib/cart-groups";
import { pagePath } from "@/lib/routes";
import { CO_CARD, CO_WRAP, CartPairs, CoAlert, CoHead, CodeField, IconLock, RemovedNotice, SumRows, money2, totalsOf, useCartTax, useInBrowser, useSaleCode } from "./shared";

/** A cart line on the cart page: what it is, the quantity, the line price. */
function Line({ l }: { l: CartLine }) {
  const cart = useCart();
  const label = `${l.name}, ${l.label}`;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(110px,auto)] sm:items-center sm:gap-x-8">
      <div className="min-w-0">
        <p className="font-aeonik text-[20px] leading-[1.25] tracking-[-0.01em] text-ndm-ink">{l.name}</p>
        <p className="mt-0.5 font-inter text-[14px] text-ndm-muted">
          {l.label} · {money(l.price)}
          {l.unit} each
        </p>
        {l.free ? <p className="mt-1 font-inter text-[13.5px] font-medium text-[#8F6B28]">+ {l.free}</p> : null}
      </div>
      <p className="text-right sm:order-3">
        {l.was ? (
          <s className="pr-was block">
            <span className="sr-only">Regular price </span>
            {money(l.was * l.qty)}
          </s>
        ) : null}
        <span className={`block font-aeonik text-[22px] leading-tight tabular-nums ${l.was ? "text-ndm-deep" : "text-ndm-ink"}`}>{money(l.price * l.qty)}</span>
        {l.was ? <span className="co-save mt-1 inline-block">Save {money((l.was - l.price) * l.qty)}</span> : null}
      </p>
      <div className="col-span-2 flex items-center gap-5 sm:order-2 sm:col-span-1">
        <QtyControl line={l} label={label} />
        <button type="button" onClick={() => cart.setQty(l, 0)} className="font-inter text-[13.5px] text-ndm-muted underline-offset-4 hover:text-ndm-ink hover:underline">
          Remove<span className="sr-only"> {label}</span>
        </button>
      </div>
    </li>
  );
}

/** 1. Cart: the lines, the estimate, and the way to checkout. Prices are WooCommerce's, checked when the cart loads. */
export function CartPage({ pairs }: { pairs: Omit<CartLine, "qty">[] }) {
  const cart = useCart();
  const ready = useInBrowser();
  /* the checkout code of a running sale replaces the prototype's promo code box, which only left a note */
  const t = totalsOf(cart.lines, useSaleCode(cart.lines).applied, useCartTax());
  const empty = cart.lines.length === 0;
  return (
    <section aria-labelledby="co-title" className={`co-band ${CO_WRAP}`}>
      <CoHead at={0} lead="Your" strong="cart" text={empty ? null : "Check your treatments, then continue to checkout, where you pay online by card."} />
      <RemovedNotice />
      {!ready ? null : empty ? (
        <div className={`${CO_CARD} mt-7 flex flex-col items-center px-6 py-14 text-center`}>
          <span className="grid size-16 place-items-center rounded-full bg-ndm-mist text-ndm-deep">
            <IconBag size={26} />
          </span>
          <p className="mt-5 font-inter text-[12px] font-semibold tracking-[.14em] text-ndm-muted uppercase">Your cart</p>
          <h2 className="mt-2 font-aeonik text-[clamp(28px,2.8vw,38px)] leading-[1.1] font-normal tracking-[-0.02em] text-ndm-ink">Your cart is empty</h2>
          <p className="mt-3 max-w-[44ch] font-inter text-[15px] leading-[1.6] text-ndm-muted">Browse treatment packages and prices, or book a free consultation and we’ll recommend a plan for you.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button href={`${pagePath("pricing")}#prices`} v="ink">
              Browse prices
            </Button>
            <Button href={ACTIONS.book} v="book" hot>
              Book Free Consultation
            </Button>
          </div>
          <div className="mt-12 w-full max-w-[760px] text-left">
            <CartPairs pairs={pairs} title="Popular treatments" kicker="Most chosen" />
          </div>
        </div>
      ) : (
        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] lg:items-start">
          <div>
            <div className={`${CO_CARD} px-[clamp(18px,2.4vw,32px)]`}>
              <div className="flex items-baseline justify-between border-b border-ndm-ink/10 py-5">
                <h2 className="font-aeonik text-[22px] font-normal tracking-[-0.01em] text-ndm-ink">Treatments in your cart</h2>
                <span className="font-inter text-[13.5px] text-ndm-muted">
                  {cart.count} {cart.count === 1 ? "item" : "items"}
                </span>
              </div>
              {/* under the price-list category each line was added from (user, 2027-01-01) */}
              <div className="-mx-[clamp(18px,2.4vw,32px)] pb-1">
                {cartGroups(cart.lines).map((g) => (
                  <section key={g.cat} aria-label={g.cat}>
                    <h3 className="inc-cat px-[clamp(18px,2.4vw,32px)]">
                      {g.cat}
                      <span>
                        {g.count} {g.count === 1 ? "item" : "items"}
                      </span>
                    </h3>
                    <ul className="divide-y divide-ndm-ink/10 px-[clamp(18px,2.4vw,32px)]" role="list">
                      {g.lines.map((l) => (
                        <Line key={l.key} l={l} />
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <CoAlert tone="ok" title="Free consultation included">
                Every treatment starts with an in-person consultation and VISIA® skin analysis, at no charge.
              </CoAlert>
              <CoAlert tone="warn" title="Prices are estimates">
                HST is estimated until checkout. Your provider confirms your plan at your consultation.
              </CoAlert>
            </div>
          </div>
          {/* the summary and the suggestions stay together; on wide screens the column sticks and scrolls on its own when it is taller than the window */}
          <div className="co-side grid gap-4" data-lenis-prevent="">
            <aside className={`${CO_CARD} co-sumcard overflow-hidden p-[clamp(20px,2.4vw,28px)]`} aria-label="Cart summary">
              <h2 className="font-aeonik text-[22px] font-normal tracking-[-0.01em] text-ndm-ink">Summary</h2>
              <div className="mt-3">
                <SumRows t={t} />
                <CodeField lines={cart.lines} />
              </div>
              <Button href={pagePath("checkout")} v="ink" block className="mt-5">
                Proceed to checkout
              </Button>
              <p className="mt-2.5 flex items-center justify-center gap-2 font-inter text-[12.5px] text-ndm-muted">
                <IconLock />
                Secure card payment at checkout
              </p>
              <p className="mt-4 flex items-start gap-2 border-t border-ndm-ink/10 pt-4 font-inter text-[12.5px] leading-[1.45] text-ndm-muted">
                <IconCheckBadge className="mt-0.5 shrink-0 text-ndm-deep" />
                Every treatment starts with a free, in-person consultation. Payment is made online by card at checkout.
              </p>
            </aside>
            <div className={`${CO_CARD} p-[clamp(18px,2.2vw,24px)]`}>
              <CartPairs pairs={pairs} compact max={2} kicker="Before you finish" title="Pairs well with your treatment" />
            </div>
          </div>
        </div>
      )}
      {/* phones: the total and the next step stay in reach */}
      {ready && !empty && (
        <div data-float-avoid="" className="co-bar fixed inset-x-0 bottom-0 z-[58] flex items-center justify-between gap-4 border-t border-ndm-ink/10 bg-white/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
          <span>
            <span className="block font-inter text-[12px] text-ndm-muted">Estimated total</span>
            <span className="font-aeonik text-[22px] leading-none tabular-nums">{money2(t.total)}</span>
          </span>
          <Button href={pagePath("checkout")} v="ink">
            Checkout
          </Button>
        </div>
      )}
    </section>
  );
}
