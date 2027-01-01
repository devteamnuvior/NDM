"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import clinicPhoto from "@/assets/images/clinic/clinic-2.jpg";
import { useIsHere, useMenuLink } from "@/components/layout/concern-paths";
import {
  categoryOf,
  MenuEntry,
  MenuPhoto,
  menuEntryLink,
} from "@/components/layout/header/menu-items";
import { useSiteSettings } from "@/components/layout/site-settings";
import { Button } from "@/components/ui/button";
import { IconArrow, IconCheckBadge } from "@/components/ui/icons";
import { SiteLink } from "@/components/ui/site-link";
import { ACTIONS, type PageId } from "@/config/routes";
import { NAMICA_SPHERE_SRC } from "@/config/site";
import { guidePath } from "@/lib/guide-links";
import { contentLink, resolveLabel } from "@/lib/routes";
import type { ResolvedLink } from "@/types/navigation";
import type { MenuLink, SiteMenu } from "@/types/site-settings";
import { withBase } from "@/lib/base-path";

export interface MenuPanelProps {
  open: boolean;
  /** The open page, when it is one of the route table's. The panels mark the open page's link themselves, by its address (`useIsHere`). */
  current?: PageId;
  /** Called when a link is followed, so the panel closes. */
  onLink: () => void;
  /** Load the panel's photos now, instead of waiting until it is first opened. */
  eager?: boolean;
}

export const PANEL_CLASS =
  "panel w-full rounded-[28px] border border-black/5 bg-white text-ndm-ink shadow-[0_50px_90px_-40px_rgba(11,15,19,.45)]";

/* A group's links without the category's own name (the panel title already links there),
   unless that would leave the group empty (Laser Hair Removal has only its own name). */
function listItems(items: MenuLink[], own: string): MenuLink[] {
  const rest = items.filter((it) => it.label !== own);
  return rest.length ? rest : items;
}

/* Aptos in the procedures menu: the treatment links, ending with the category's own page, beside the NAMICA story card */
function AptosLinks({
  items,
  own,
  onLink,
}: {
  items: MenuLink[];
  own: { label: string; to: ResolvedLink };
  onLink: () => void;
}) {
  const isHere = useIsHere();
  return (
    <div className="mt-4">
      <p className="mb-1 font-mont text-[11px] tracking-[.14em] text-ndm-muted uppercase">
        Treatment
      </p>
      <ul role="list">
        {items.map((it, ii) => (
          <li key={`${ii}-${it.label}`}>
            <SiteLink
              to={menuEntryLink(it, resolveLabel)}
              here={isHere(menuEntryLink(it, resolveLabel))}
              onClick={onLink}
              className="menu-item group font-mont"
            >
              <span className="min-w-0">{it.label}</span>
              <IconArrow size={12} className="menu-arrow" />
            </SiteLink>
          </li>
        ))}
        <li>
          <SiteLink
            to={own.to}
            here={isHere(own.to)}
            onClick={onLink}
            className="menu-item group font-mont"
          >
            <span className="min-w-0">{own.label}</span>
            <IconArrow size={12} className="menu-arrow" />
          </SiteLink>
        </li>
      </ul>
    </div>
  );
}

/* NAMICA: the purple frame, the same size as the consultation photo card beside it */
function AptosCard({
  card,
  onLink,
  eager,
}: {
  card: SiteMenu["aptos"];
  onLink: () => void;
  eager?: boolean;
}) {
  return (
    <SiteLink
      to={contentLink(card.link)}
      onClick={onLink}
      className="namica group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-[16px] p-5 text-white"
    >
      {/* eslint-disable @next/next/no-img-element -- remote badge art, shown at a fixed small size */}
      <img
        src={withBase(NAMICA_SPHERE_SRC)}
        alt=""
        aria-hidden="true"
        loading={eager ? "eager" : "lazy"}
        width={240}
        height={240}
        className="namica-sphere pointer-events-none absolute -top-10 -right-8 w-[190px] opacity-90 transition-transform duration-700 group-hover:scale-105"
      />
      <img
        src={withBase(NAMICA_SPHERE_SRC)}
        alt=""
        aria-hidden="true"
        loading={eager ? "eager" : "lazy"}
        width={240}
        height={240}
        className="namica-sphere namica-sphere-2 pointer-events-none absolute top-[18%] left-[16%] w-[30px] opacity-70 blur-[1px]"
      />
      {/* eslint-enable @next/next/no-img-element */}
      <span className="relative block font-mont text-[11px] tracking-[.14em] text-[#C9C2F4] uppercase">
        {card.tag}
      </span>
      <span className="relative mt-2 block font-aeonik text-[22px] leading-[1.2]">
        {card.title}
      </span>
      {card.subtitle && (
        <span className="relative mt-1.5 block font-inter text-[12.5px] font-medium tracking-[.04em] text-[#C9C2F4]">
          {card.subtitle}
        </span>
      )}
      {card.badge && (
        <span className="relative mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 font-inter text-[12px] text-white/90">
          <IconCheckBadge size={14} />
          {card.badge}
        </span>
      )}
    </SiteLink>
  );
}

/** Procedures: categories on the left, the open category's treatments, then the consultation photo card. */
export function MegaMenu({ open, onLink, eager }: MenuPanelProps) {
  const { menu, header } = useSiteSettings();
  const categories = menu.procedures.categories;
  /* a procedure that has a page in WordPress (the post type "Procedures") links to it */
  const menuLink = useMenuLink();
  const isHere = useIsHere();
  const hereCat = categoryOf(categories, (it) => isHere(menuEntryLink(it, menuLink)), usePathname());
  const [act, setAct] = useState(hereCat ?? categories[0]?.id);
  /* the header stays through a move to another page: the panel then opens on that page's category */
  const [seenCat, setSeenCat] = useState(hereCat);
  if (seenCat !== hereCat) {
    setSeenCat(hereCat);
    if (hereCat) setAct(hereCat);
  }
  const cat = categories.find((c) => c.id === act) ?? categories[0];
  if (!cat) return null;
  /* the category's own link, else its guide ("/skin") */
  const guide = guidePath(cat.id);
  const catLink = cat.link ? contentLink(cat.link) : guide ? { href: guide, internal: true as const } : resolveLabel(cat.label);
  const isAptos = cat.aptos;
  /* the treatment named like its category: the category's title links to it, so the list leaves it out */
  const own = cat.groups
    .flatMap((g) => g.items)
    .find((it) => it.label === cat.label);
  /* where the title goes: the category's own link, else that treatment's page (a WordPress post or a built-in page) */
  const ownLink = own ? menuEntryLink(own, menuLink) : undefined;
  const titleLink =
    !cat.link && !guide && ownLink && !ownLink.href.startsWith("#") ? ownLink : catLink;
  /* a long category takes the photo card's room: its groups side by side, nothing to scroll (user, 2026-12-22) */
  const wide = cat.groups.length > 2;
  const titleLinks = Boolean(cat.link || titleLink.page || titleLink.internal);

  return (
    <div className={PANEL_CLASS} data-open={open}>
      <div
        className={`grid gap-4 p-4 2xl:p-5 ${
          isAptos
            ? "grid-cols-[210px_minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)] 2xl:grid-cols-[260px_minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)]"
            : wide
              ? "grid-cols-[210px_1fr] 2xl:grid-cols-[260px_1fr]"
              : "grid-cols-[210px_1fr_340px] 2xl:grid-cols-[260px_1fr_340px]"
        }`}
      >
        <ul className="rounded-[16px] bg-ndm-mist/70 p-2" role="list">
          {categories.map((c) => {
            const on = c.id === act;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onMouseEnter={() => setAct(c.id)}
                  onFocus={() => setAct(c.id)}
                  onClick={() => setAct(c.id)}
                  aria-pressed={on}
                  className={`flex w-full items-center justify-between rounded-[12px] px-4 py-3 text-left font-mont text-[14px] transition-colors ${on ? "bg-white text-ndm-blue shadow-xs" : "text-ndm-ink hover:bg-white/70"}`}
                >
                  <span className="flex items-center gap-2">
                    {c.label}
                    {c.id === hereCat && (
                      <i
                        aria-hidden="true"
                        className="ndm-beat size-1.5 rounded-full bg-ndm-blue shadow-[0_0_0_3px_rgb(var(--site-mid-rgb)/.18)]"
                      />
                    )}
                  </span>
                  <IconArrow
                    className={`transition-transform ${on ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"}`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
        <div className="h-[448px] px-5 py-4">
          <div className="flex items-baseline justify-between gap-4 border-b border-ndm-line pb-4">
            <div>
              {titleLinks && !isAptos ? (
                <SiteLink
                  to={titleLink}
                  onClick={onLink}
                  className="group inline-flex items-center gap-2 font-aeonik text-[26px] leading-tight hover:text-ndm-deep"
                >
                  {cat.label}
                  <IconArrow
                    size={14}
                    className="text-ndm-deep transition-transform group-hover:translate-x-0.5"
                  />
                </SiteLink>
              ) : (
                <p className="font-aeonik text-[26px] leading-tight">
                  {cat.label}
                </p>
              )}
              <p className="mt-1 max-w-[46ch] text-[13.5px] text-ndm-muted">
                {cat.blurb}
              </p>
            </div>
            {wide && (
              <a
                href={withBase(ACTIONS.book)}
                onClick={onLink}
                className="group inline-flex shrink-0 items-center gap-2 self-end font-mont text-[14px] font-medium text-ndm-deep"
              >
                Free consultation &amp; VISIA® analysis
                <IconArrow size={12} className="transition-transform group-hover:translate-x-0.5" />
              </a>
            )}
          </div>
          {isAptos ? (
            <AptosLinks
              items={(cat.groups[0]?.items ?? []).filter(
                (it) => it.label !== cat.label,
              )}
              own={{
                label: cat.label,
                to: own
                  ? menuEntryLink(own, resolveLabel)
                  : cat.link
                    ? contentLink(cat.link)
                    : resolveLabel(cat.label),
              }}
              onLink={onLink}
            />
          ) : (
            <div
              className={`mt-4 grid gap-x-8 gap-y-5 ${wide ? "grid-cols-4" : cat.groups.length > 1 ? "grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]" : ""}`}
            >
              {cat.groups.map((g, gi) => (
                <div key={`${gi}-${g.title}`}>
                  {g.title && (
                    <p className="mb-2 font-mont text-[11px] tracking-[.14em] text-ndm-muted uppercase">
                      {g.title}
                    </p>
                  )}
                  <ul
                    className={!wide && (g.items.length > 7 || (gi > 0 && g.items.length > 4)) ? "columns-2 gap-6" : ""}
                    role="list"
                  >
                    {listItems(g.items, cat.label).map((it, ii) => (
                      <li
                        key={`${ii}-${it.label}`}
                        className="break-inside-avoid"
                      >
                        <MenuEntry
                          label={it.label}
                          to={menuEntryLink(it, menuLink)}
                          here={isHere(menuEntryLink(it, menuLink))}
                          onClick={onLink}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
        {isAptos && (
          <AptosCard card={menu.aptos} onLink={onLink} eager={eager} />
        )}
        {!wide && (
        <a
          href={withBase(ACTIONS.book)}
          onClick={onLink}
          className="group relative min-h-[380px] overflow-hidden rounded-[16px] text-white"
        >
          <MenuPhoto
            src={menu.procedures.card.photo}
            fallback={clinicPhoto}
            eager={eager}
            sizes="(min-width: 1536px) 420px, 340px"
          />
          <span className="absolute inset-0 bg-linear-to-t/srgb from-[#0B0F13]/85 via-[#0B0F13]/25 to-transparent" />
          <span className="absolute inset-x-0 bottom-0 p-5">
            <span className="block font-mont text-[11px] tracking-[.14em] text-white/75 uppercase">
              {menu.procedures.card.tag}
            </span>
            <span className="mt-2 block font-aeonik text-[22px] leading-[1.2]">
              {menu.procedures.card.title}
            </span>
            <Button as="span" v="book" onDark className="btn-g mt-4">
              {header.bookLabel}
            </Button>
          </span>
        </a>
        )}
      </div>
    </div>
  );
}
