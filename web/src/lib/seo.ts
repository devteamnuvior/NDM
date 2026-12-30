import "server-only";
import type { Metadata } from "next";
import { BASE_PATH, withBase } from "@/lib/base-path";
import { videoCover, videoEmbedUrl, videoFile, videoPoster, type SiteVideo } from "@/config/videos";

/**
 * This site's public address (SITE_URL, see .env.example), without a trailing slash; null while it is
 * not set. Canonical links, social cards and structured data need full addresses: without SITE_URL they
 * are written as paths, and the sitemap stays empty, rather than naming a wrong host.
 */
export function siteOrigin(): string | null {
  const raw = process.env.SITE_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

/**
 * A path of this site as a full address ("/blog" -> "https://host/blog", or "https://host/react/blog"
 * when the site is served from a folder); the path itself, folder included, while SITE_URL is not set.
 */
export function absolute(path: string): string {
  return /^https?:/.test(path) ? path : `${siteOrigin() ?? ""}${withBase(path)}`;
}

/** The clinic as the publisher of its pages. Only what the site itself states: the name and the address of the site. */
export function publisher(): Record<string, unknown> {
  const origin = siteOrigin();
  return { "@type": "MedicalOrganization", name: "NewDermaMed", ...(origin ? { url: `${origin}${BASE_PATH}` } : {}) };
}

/** The photo a shared link shows when its page has none of its own: the clinic's reception. */
export const SHARE_PHOTO = { src: "/assets/home/hero/reception.jpg", alt: "The NewDermaMed clinic reception in Toronto" };

/**
 * What a link to a page shows when it is shared in a message or on social media: the page's own title and
 * description, and its header photo (or SHARE_PHOTO when it has none). Without these tags an app picks a
 * photo from the page by itself, and takes the clinic photos in the menu, the same on every page.
 */
export function shareTags(page: { title: string; description?: string; path: string; photo?: string; alt?: string }): Pick<Metadata, "openGraph" | "twitter"> {
  const { title, description } = page;
  const image = page.photo ? { url: absolute(page.photo), alt: page.alt || title } : { url: absolute(SHARE_PHOTO.src), alt: SHARE_PHOTO.alt };
  return {
    openGraph: { type: "website", url: absolute(page.path), siteName: "NewDermaMed", locale: "en_CA", title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** A breadcrumb trail for search engines: [name, path] pairs after Home. */
export function breadcrumbList(trail: [name: string, path: string][]): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
  };
}

/**
 * The videos of a page for search engines, one VideoObject each: the video's own name, description, cover,
 * upload date and length (config/videos.ts), and the address of the player the page embeds or of the file it plays.
 */
export function videoObjects(videos: SiteVideo[]): Record<string, unknown>[] {
  return videos.map((v) => ({
    "@type": "VideoObject",
    name: v.title,
    description: v.description,
    thumbnailUrl: v.id ? [videoCover(v.id), videoCover(v.id, "hqdefault")] : [videoPoster(v)],
    uploadDate: v.uploaded,
    duration: v.length,
    /* a YouTube video is named by its player's address, a video on our own server by its file's */
    ...(v.id ? { embedUrl: videoEmbedUrl(v.id) } : { contentUrl: videoFile(v) }),
    publisher: publisher(),
  }));
}
