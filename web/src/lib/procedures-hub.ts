import "server-only";
import { APTOS_SLUG } from "@/config/aptos";
import { HUB_COPY, HUB_PHOTOS } from "@/config/procedures-hub";
import { getHomeCopy } from "@/lib/home";
import { concernPath, procedurePath } from "@/lib/post-paths";
import { hubCopyFromWordPress } from "@/lib/procedures-hub-copy";
import { getConcernList, getProcedure, getProcedureList, getProceduresHubPage, settle } from "@/lib/wordpress";
import type { HubArea, HubCopy } from "@/types/procedures-hub";

/** One treatment card of the hub: what WordPress says it is called and where it lives, plus the hub's words. */
export interface HubCard {
  slug: string;
  title: string;
  path: string;
  text: string;
  areas: HubArea[];
  concerns: string[];
  /** The card photo: the one chosen for the card in WordPress, else the treatment's card on the home page (WordPress), else the site's own, else the page's own header photo from WordPress; empty when none exists. */
  img: string;
  /** Where the photo is cropped (WordPress's "photo focus"), "50% 50%" when not set. */
  pos: string;
}

export interface HubView {
  /** The page's words: the WordPress page with the template "Procedures page", else the built-in copy. */
  copy: HubCopy;
  groups: { id: string; title: string; intro: string; cards: HubCard[] }[];
  /** How many treatment pages the hub links to. */
  count: number;
  concerns: { title: string; items: { title: string; path: string }[] }[];
  compare: { id: string; title: string; question: string; cols: { title: string; path: string }[]; rows: [string, string[]][] }[];
  tech: { name: string; what: string; links: { title: string; path: string }[] }[];
  /** False when WordPress could not be reached: the page then says so instead of listing anything. */
  ok: boolean;
}

const APTOS = { slug: APTOS_SLUG, title: "Aptos Thread Lift", path: `/${APTOS_SLUG}` };

/**
 * The hub's words, groups, comparisons and questions: the published WordPress page with the template
 * "Procedures page" (or the slug "procedures"). When WordPress cannot be reached, or it has no such page,
 * or the page is not published or was never filled in, the built-in copy is shown.
 */
export async function getHubCopy(): Promise<HubCopy> {
  const read = await settle(getProceduresHubPage);
  return read.ok && read.data && read.data.filled !== false ? hubCopyFromWordPress(read.data, HUB_COPY) : HUB_COPY;
}

/**
 * The /procedures hub: every published procedure (and the Aptos page) in the hub's groups, with a photo,
 * the concern pages by area, the comparisons and the technology, each pointing at the page WordPress holds.
 * Anything WordPress no longer holds is left out; any procedure the hub does not know yet is listed under
 * "More treatments", so a new page is never missing from the hub.
 */
export async function getProceduresHub(): Promise<HubView> {
  const [procs, concernsRead, home, copy] = await Promise.all([settle(getProcedureList), settle(getConcernList), getHomeCopy(), getHubCopy()]);
  const list = procs.ok ? procs.data : [];
  const pages = new Map<string, { title: string; path: string }>(list.map((p) => [p.slug, { title: p.title, path: procedurePath(p.type, p.slug, p.parents) }]));
  if (procs.ok) pages.set(APTOS.slug, { title: APTOS.title, path: APTOS.path });

  /* the photos of the home page's treatment cards, by the page each one opens: changed there, changed here */
  const homePhotos = new Map<string, string>();
  for (const c of home.treatments.tabs.flatMap((t) => t.cards)) if (!homePhotos.has(c.href)) homePhotos.set(c.href, c.image.src);

  /* the page's own header photo for every card without a chosen one (the same cached read the procedure page makes) */
  const items = copy.groups.flatMap((g) => g.items);
  const known = new Set(items.map((i) => i.slug));
  const skip = new Set(copy.skip);
  const needPhoto = [...items.filter((i) => !i.img && !HUB_PHOTOS[i.slug]).map((i) => i.slug), ...list.filter((p) => !known.has(p.slug)).map((p) => p.slug)].filter((s) => s !== APTOS.slug && pages.has(s));
  const heroes = new Map<string, { src: string; pos: string }>();
  await Promise.all(
    [...new Set(needPhoto)].map(async (slug) => {
      const read = await settle(() => getProcedure(slug));
      const hero = read.ok ? read.data?.hero : null;
      if (hero?.src) heroes.set(slug, { src: hero.src, pos: read.ok ? read.data?.content?.hero_position || "50% 50%" : "50% 50%" });
    }),
  );

  /* a treatment has one card: the first group that names it */
  const placed = new Set<string>();
  const card = (slug: string, text: string, areas: HubArea[], concerns: string[], img?: string): HubCard | null => {
    const page = pages.get(slug);
    if (!page || placed.has(slug)) return null;
    placed.add(slug);
    const own = slug === APTOS.slug ? { src: "/assets/aptos/midface-vectors.jpg", pos: "50% 40%" } : heroes.get(slug);
    const chosen = img || (homePhotos.get(page.path) ?? HUB_PHOTOS[slug]);
    return { slug, title: page.title, path: page.path, text, areas, concerns, img: chosen ?? own?.src ?? "", pos: chosen ? "50% 40%" : (own?.pos ?? "50% 50%") };
  };

  const groups = copy.groups.map((g) => ({
    id: g.id,
    title: g.title,
    intro: g.intro,
    cards: g.items.map((i) => card(i.slug, i.text, i.areas, i.concerns, i.img)).filter((c): c is HubCard => !!c),
  }));
  /* a card of "More treatments" may have its own photo and text in WordPress */
  const moreItems = new Map(copy.more.items.map((i) => [i.slug, i]));
  const extra = list
    .filter((p) => !known.has(p.slug) && !skip.has(p.slug))
    .map((p) => card(p.slug, moreItems.get(p.slug)?.text || copy.more.text, [], [], moreItems.get(p.slug)?.img))
    .filter((c): c is HubCard => !!c);
  if (extra.length) groups.push({ id: "more", title: copy.more.title, intro: copy.more.intro, cards: extra });
  const shown = groups.filter((g) => g.cards.length);

  const concernList = concernsRead.ok ? concernsRead.data : [];
  const concernPages = new Map(concernList.map((c) => [c.slug, { title: c.title, path: concernPath(c.slug, c.parents) }]));
  const listed = new Set(copy.concerns.groups.flatMap((g) => g.slugs));
  const concerns = copy.concerns.groups.map((g) => ({ title: g.title, items: g.slugs.map((s) => concernPages.get(s)).filter((x): x is { title: string; path: string } => !!x) }));
  const otherConcerns = concernList.filter((c) => !listed.has(c.slug)).map((c) => concernPages.get(c.slug)!);
  if (otherConcerns.length) concerns.push({ title: "More", items: otherConcerns });

  const link = (slug: string) => pages.get(slug);
  const compare = copy.compare.items
    .map((c, i) => ({ id: `c${i + 1}`, title: c.title, question: c.question, cols: c.cols.map(link), rows: c.rows.map((r): [string, string[]] => [r.label, r.values]) }))
    .filter((c): c is HubView["compare"][number] => c.cols.every(Boolean));
  const tech = copy.tech.items.map((t) => ({ name: t.name, what: t.what, links: t.slugs.map(link).filter((x): x is { title: string; path: string } => !!x) }));

  return { copy, groups: shown, count: shown.reduce((n, g) => n + g.cards.length, 0), concerns: concerns.filter((g) => g.items.length), compare, tech, ok: procs.ok };
}
