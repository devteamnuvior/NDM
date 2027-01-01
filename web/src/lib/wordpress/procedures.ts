import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { BUILT_IN_PROCEDURES } from "@/config/procedure";
import type { WPProcedure, WPProcedureSummary } from "@/types/procedure";
import { wpFetch } from "./client";
import { WordPressError } from "./errors";
import { WP_TAGS } from "./tags";

/**
 * The procedure pages (the post type "Procedures"), through the ndm-headless plugin's routes. Cached;
 * WordPress clears it the moment a procedure changes.
 */

/** Every published procedure, and the site's own pages WordPress has no post for (config/procedure.ts): its name and its address on the site. */
export async function getProcedureList(): Promise<WPProcedureSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(WP_TAGS.all, WP_TAGS.procedures);

  const posts = (await wpFetch<WPProcedureSummary[]>("ndm/v1/procedures")).data;
  const own = Object.entries(BUILT_IN_PROCEDURES).flatMap(([slug, p]) => (p.name && !posts.some((x) => x.slug === slug) ? [{ slug, title: p.name, type: p.type }] : []));
  return [...posts, ...own];
}

/** The published procedure at this address, or null when there is none. */
export async function getProcedure(slug: string): Promise<WPProcedure | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(WP_TAGS.all, WP_TAGS.procedures);

  try {
    return (await wpFetch<WPProcedure>(`ndm/v1/procedures/${slug}`)).data;
  } catch (error) {
    if (error instanceof WordPressError && error.notFound) return null;
    throw error;
  }
}
