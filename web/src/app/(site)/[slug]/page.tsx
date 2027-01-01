import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { GuidePage } from "@/components/guide/guide-page";
import { AptosPage } from "@/components/treatment/aptos-page";
import { JsonLd } from "@/components/ui/json-ld";
import { BUILT_IN_APTOS } from "@/config/aptos";
import { GUIDES, GUIDES_UPDATED } from "@/config/guides";
import { getAptosSlugs, getAptosView } from "@/lib/aptos";
import { getArticleView } from "@/lib/blog";
import { getConcernView } from "@/lib/concern";
import { getGuideView } from "@/lib/guide";
import { articlePath } from "@/lib/post-paths";
import { getProcedureView } from "@/lib/procedure";
import { absolute, breadcrumbList, publisher, shareTags } from "@/lib/seo";
import type { GuideView } from "@/types/guide";

/**
 * One-part addresses. The category guides ("/skin", config/guides.ts) and the Aptos Thread Lift page (/aptos-thread-lift, a standard WordPress page with the
 * template "Aptos Thread Lift page") live here. Pages made from a post type have their type's folder
 * (`@/lib/post-paths`): their old one-part address sends the visitor on, a procedure first
 * ("/botox" -> "/injectables/botox"), then a concern ("/wrinkles-fine-lines" ->
 * "/concerns/wrinkles-fine-lines"), then an article ("/what-causes-rosacea-redness" ->
 * "/blog/what-causes-rosacea-redness").
 */
/* an address with no page behind it must answer "not found": the page waits for WordPress before it sends anything */
export const instant = false;

export async function generateStaticParams() {
  const slugs = new Set([...Object.keys(GUIDES), ...Object.keys(BUILT_IN_APTOS), ...(await getAptosSlugs())]);
  return Array.from(slugs, (slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = Object.hasOwn(GUIDES, slug) ? GUIDES[slug] : undefined;
  if (guide) {
    const { seoTitle: title, seoDescription: description, photo } = guide;
    return { title, description, alternates: { canonical: absolute(`/${slug}`) }, ...shareTags({ title, description, path: `/${slug}`, photo: photo.src, alt: photo.alt }) };
  }
  const view = await getAptosView(slug);
  if (view) return { title: view.title, description: view.description, ...shareTags({ title: view.title, description: view.description, path: `/${slug}`, photo: view.page.hero.desktop, alt: view.page.hero.alt }) };
  /* an address with no page keeps the 404's own title once the page has streamed in (it would turn into the site's default) */
  return (await movedTo(slug)) ? {} : { title: "Page not found | NewDermaMed", robots: { index: false } };
}

/** Where a page that used to have this one-part address lives now, or null. */
async function movedTo(slug: string): Promise<string | null> {
  const procedure = await getProcedureView(slug);
  if (procedure) return procedure.path;
  const concern = await getConcernView(slug);
  if (concern) return concern.path;
  if (await getArticleView(slug)) return articlePath(slug);
  return null;
}

/** A guide for search engines: the page, its treatments in order, its questions and its breadcrumb. */
function guideGraph(g: GuideView): Record<string, unknown>[] {
  const url = absolute(`/${g.slug}`);
  const items = g.groups.flatMap((x) => x.items);
  return [
    { "@type": "MedicalWebPage", "@id": `${url}#page`, url, name: g.seoTitle, description: g.seoDescription, inLanguage: "en-CA", dateModified: GUIDES_UPDATED.iso, publisher: publisher() },
    {
      "@type": "ItemList",
      name: `${g.label} treatments at NewDermaMed`,
      numberOfItems: items.length,
      itemListElement: items.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${url}#${t.id}` })),
    },
    { "@type": "FAQPage", mainEntity: [...g.quick, ...g.faqs].map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
    breadcrumbList([
      ["Procedures", "/procedures"],
      [g.label, `/${g.slug}`],
    ]),
  ];
}

export default async function OnePart({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const guide = await getGuideView(slug);
  if (guide) {
    return (
      <>
        <JsonLd graph={guideGraph(guide)} />
        <GuidePage view={guide} />
      </>
    );
  }
  const aptos = await getAptosView(slug);
  if (aptos) return <AptosPage view={aptos} />;
  const to = await movedTo(slug);
  if (!to) notFound();
  redirect(to);
}

