import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { WPProceduresHubPage } from "@/types/procedures-hub";
import { wpFetch } from "./client";
import { WordPressError } from "./errors";
import { WP_TAGS } from "./tags";

/**
 * The Procedures page, the treatments hub (the standard WordPress page with the template "Procedures
 * page"), through the ndm-headless plugin's route. Cached; WordPress clears it the moment the page changes.
 */

/** The published Procedures page, or null when WordPress has no such page or it is not published. */
export async function getProceduresHubPage(): Promise<WPProceduresHubPage | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(WP_TAGS.all, WP_TAGS.proceduresHub);

  try {
    return (await wpFetch<WPProceduresHubPage>("ndm/v1/procedures-page")).data;
  } catch (error) {
    if (error instanceof WordPressError && error.notFound) return null;
    throw error;
  }
}
