import "server-only";
import { withRealLinks } from "@/lib/site-links";
import { SITE_SETTINGS } from "@/config/site-settings";
import { SHOP_PAGE, toShopPage } from "@/config/shop";
import { getCampaign } from "@/lib/campaign";
import { getSiteSettingsRaw, settle } from "@/lib/wordpress";
import { BF_SALE } from "@/config/black-friday";
import { pagePath, toSlug } from "@/lib/routes";
import type { Announcement, MenuCategory, MenuGroup, MenuItem, SiteMenu, SiteSettings, SocialNetwork, WPSiteSettings } from "@/types/site-settings";

const NETWORKS: SocialNetwork[] = ["instagram", "facebook", "youtube", "x", "linkedin"];

/** Seconds a message stays: a number from 2 to 20, else the built-in time. */
function seconds(raw: string): number {
  const n = Number.parseFloat(raw.replace(",", "."));
  return Number.isFinite(n) && n >= 2 && n <= 20 ? n : SITE_SETTINGS.header.announcement.seconds;
}

/** WordPress trims what is typed: the words and their link words get back the space between them. */
const spaced = (text: string, cta: string) => (text && cta && !/\s$/.test(text) ? `${text} ` : text);

const MENU_KINDS: Record<WPSiteSettings["content"]["menu_items"][number]["kind"], MenuItem["kind"]> = {
  Link: "link",
  "Procedures panel": "procedures",
  "Concerns panel": "concerns",
  "About panel": "about",
  "Skincare shop": "shop",
};

/** Groups as the panels read them: links without words, and groups left with no link, are left out. */
function groups(list: WPSiteSettings["content"]["concerns_groups"]): MenuGroup[] {
  return list.map((g) => ({ title: g.title, items: g.items.filter((it) => it.label) })).filter((g) => g.items.length);
}

/**
 * The Procedures menu as it was arranged on 2026-12-22 (user): every treatment of the price list has an entry, Skin is four
 * even groups, Laser Hair Removal lists its areas. WordPress's menu was saved before that, so until one of the new entries
 * is typed there, a category it shares with the built-in menu takes the built-in groups; an entry only WordPress has stays, at the end,
 * and a link typed there is kept. From then on the menu reads as WordPress has it.
 */
const ADDED = ["dysport", "microneedling-with-prp", "hip-dip-contouring", "prp-hair-restoration"];
function arranged(categories: MenuCategory[]): MenuCategory[] {
  const typed = categories.flatMap((c) => c.groups.flatMap((g) => g.items));
  if (typed.some((it) => ADDED.includes(toSlug(it.label)))) return categories;
  return categories.map((c) => {
    const built = SITE_SETTINGS.menu.procedures.categories.find((b) => toSlug(b.label) === toSlug(c.label));
    if (!built) return c;
    const own = c.groups.flatMap((g) => g.items);
    const next = built.groups.map((g) => ({ ...g, items: g.items.map((it) => ({ ...it, link: own.find((o) => toSlug(o.label) === toSlug(it.label))?.link || it.link })) }));
    const listed = new Set(next.flatMap((g) => g.items.map((it) => toSlug(it.label))));
    const extra = own.filter((it) => !listed.has(toSlug(it.label)));
    return { ...c, groups: next.map((g, i) => (i === next.length - 1 ? { ...g, items: [...g.items, ...extra] } : g)) };
  });
}

/** The menu of the WordPress settings. An empty list falls back to the built-in one, an empty label to the built-in words. */
function menuFromWordPress(c: WPSiteSettings["content"]): SiteMenu {
  const d = SITE_SETTINGS.menu;
  const items = c.menu_items.filter((m) => m.label).map((m): MenuItem => ({ label: m.label, kind: MENU_KINDS[m.kind] ?? "link", link: m.link, newTab: m.new_tab }));
  const used = new Set<string>();
  const categories = c.proc_categories
    .filter((cat) => cat.label)
    .map((cat) => {
      /* the id only tells the categories apart: a name used twice gets a number */
      let id = toSlug(cat.label) || "category";
      for (let n = 2; used.has(id); n++) id = `${toSlug(cat.label)}-${n}`;
      used.add(id);
      return { id, label: cat.label, link: cat.link, blurb: cat.blurb, aptos: cat.layout === "Aptos (NAMICA card)", groups: groups(cat.groups) };
    });
  const concernGroups = groups(c.concerns_groups);
  const aboutLinks = c.about_links.filter((l) => l.label);
  return {
    items: items.length ? items : d.items,
    procedures: {
      categories: categories.length ? arranged(categories) : d.procedures.categories,
      card: { tag: c.proc_card_tag || d.procedures.card.tag, title: c.proc_card_title || d.procedures.card.title, photo: c.proc_card_photo?.src ?? "" },
    },
    aptos: {
      tag: c.aptos_tag || d.aptos.tag,
      title: c.aptos_title || d.aptos.title,
      subtitle: c.aptos_subtitle,
      badge: c.aptos_badge,
      link: c.aptos_link || d.aptos.link,
    },
    concerns: {
      title: c.concerns_title || d.concerns.title,
      text: c.concerns_text,
      groups: concernGroups.length ? concernGroups : d.concerns.groups,
      card: { tag: c.concerns_card_tag || d.concerns.card.tag, title: c.concerns_card_title || d.concerns.card.title, photo: c.concerns_card_photo?.src ?? "" },
    },
    about: {
      links: aboutLinks.length ? aboutLinks : d.about.links,
      photos: { uptown: c.about_photo_uptown?.src ?? "", downtown: c.about_photo_downtown?.src ?? "" },
      cardLink: c.about_card_link || d.about.cardLink,
    },
  };
}

/** The WordPress settings as the header and footer read them. Rules are written beside each field in WordPress. */
function fromWordPress(wp: WPSiteSettings): SiteSettings {
  const c = wp.content;
  const d = SITE_SETTINGS;

  const desktop: Announcement[] = c.announce_desktop
    .filter((m) => m.text || m.link_label)
    .map((m, i) => ({ id: `d${i}`, kind: "message", text: spaced(m.text, m.link_label), cta: m.link_label || undefined, href: m.link || "#" }));
  const mobile: Announcement[] = c.announce_mobile.flatMap((m, i): Announcement[] => {
    if (m.kind === "Clinic phone numbers") return [{ id: `m${i}`, kind: "phones" }];
    if (!m.text && !m.link_label) return [];
    return [{ id: `m${i}`, kind: "message", text: spaced(m.text, m.link_label), cta: m.link_label || undefined, href: m.link || "#", external: m.new_tab || undefined }];
  });

  const columns = c.columns
    .map((col) => ({ title: col.title, links: col.links.filter((l) => l.label) }))
    .filter((col) => col.title || col.links.length);

  return {
    header: {
      announcement: {
        /* no message in either list: nothing to show */
        hidden: c.announce_hide || (!desktop.length && !mobile.length),
        badge: c.announce_badge,
        seconds: seconds(c.announce_seconds),
        desktop: desktop.length ? desktop : mobile,
        mobile: mobile.length ? mobile : desktop,
        shopLabel: c.shop_label,
      },
      bookLabel: c.book_label || d.header.bookLabel,
      bookShort: c.book_short || d.header.bookShort,
      shopLink: toShopPage(c.shop_link || d.header.shopLink),
    },
    footer: {
      film: { src: c.film_video || d.footer.film.src, poster: c.film_poster?.src || d.footer.film.poster },
      cta: {
        lead: c.cta_lead || d.footer.cta.lead,
        strong: c.cta_strong || d.footer.cta.strong,
        text: c.cta_text,
        book: c.cta_book || d.footer.cta.book,
        second: c.cta_second_label ? { label: c.cta_second_label, link: c.cta_second_link || "#" } : null,
      },
      about: c.about_text,
      badges: { award: c.badge_award, years: c.badge_years },
      columns: columns.length ? columns : d.footer.columns,
      contactTitle: c.contact_title || d.footer.contactTitle,
      email: c.email,
      copyright: c.copyright,
      social: Object.fromEntries(NETWORKS.map((n) => [n, c[`social_${n}`]])) as Record<SocialNetwork, string>,
    },
    /* settings saved before the Menu tab existed hold no menu fields: the built-in menu */
    menu: c.menu_items ? menuFromWordPress(c) : d.menu,
  };
}

/**
 * The header and footer settings: WordPress's Site Settings, or the built-in ones when WordPress cannot
 * be reached or the settings were never saved.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  const [read, campaign] = await Promise.all([settle(getSiteSettingsRaw), getCampaign()]);
  const settings = read.ok && read.data ? fromWordPress(read.data) : SITE_SETTINGS;
  /* the VIP Sale's days (the campaign's phase "vip"): every link to the offers opens the sale */
  /* every "#/slug" link of the settings opens its page (lib/post-links.ts): the shop, the lists, a treatment */
  return onSiteShop(await withRealLinks(campaign && !campaign.over && campaign.phase === "vip" ? withSaleLinks(settings) : settings));
}

/**
 * The shop is a page of this site now (/shop): a message that opens it stays in the same tab, without the
 * external-link icon, even when WordPress still says "open in a new tab" (it was the store's address then).
 */
function onSiteShop(settings: SiteSettings): SiteSettings {
  const fix = (list: Announcement[]) => list.map((m) => (m.kind === "message" && toShopPage(m.href) === SHOP_PAGE ? { ...m, href: SHOP_PAGE, external: undefined } : m));
  const a = settings.header.announcement;
  return { ...settings, header: { ...settings.header, shopLink: toShopPage(settings.header.shopLink), announcement: { ...a, desktop: fix(a.desktop), mobile: fix(a.mobile) } } };
}

/** Whether an address is the Promotion page's (with or without the site's folder, a trailing slash or a #part). */
const isPromotion = (href: string) => /(^|\/)promotion\/?(#.*)?$/.test(href.trim().replace(/^https?:\/\/[^/]+/, ""));

/**
 * The settings during the VIP Sale: the announcement that points to the offers names Black Friday and opens its
 * page, and so does the footer's Promotion link (user, 2026-11-19: they named the VIP Sale and opened /vip-sale). The header menu's Promotion item always opens the Promotion
 * page itself (user, 2026-11-15). Nothing is saved: when the phase ends the settings read as
 * they are written in WordPress again (the Black Friday phases set their own links).
 */
function withSaleLinks(settings: SiteSettings): SiteSettings {
  const sale = pagePath(BF_SALE.page);
  const message = (wide: boolean) => (m: Announcement): Announcement =>
    m.kind === "message" && isPromotion(m.href) ? { ...m, text: wide ? `${BF_SALE.name}: buy 1 get 1 free on selected packages ` : `${BF_SALE.name}: buy 1 get 1 free `, cta: "\u2192", href: sale } : m;
  const a = settings.header.announcement;
  return {
    ...settings,
    header: { ...settings.header, announcement: { ...a, desktop: a.desktop.map(message(true)), mobile: a.mobile.map(message(false)) } },
    /* the footer's Promotion link too: one with its own address, or one named after the page */
    footer: { ...settings.footer, columns: settings.footer.columns.map((c) => ({ ...c, links: c.links.map((l) => ((l.link ? isPromotion(l.link) : toSlug(l.label) === "promotion") ? { ...l, link: sale } : l)) })) },
  };
}
