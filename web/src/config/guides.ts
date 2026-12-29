import "server-only";
import { FEATURES } from "@/config/features";
import body from "@/config/guides/body.json";
import hair from "@/config/guides/hair.json";
import injectables from "@/config/guides/injectables.json";
import skin from "@/config/guides/skin.json";
import veins from "@/config/guides/veins.json";
import type { GuideContent } from "@/types/guide";

/**
 * The category guides (user, 2026-12-29): one long page per category of the Procedures menu, at the
 * category's own address (/injectables, /skin, /body, /veins, /hair). Their words are the JSON files beside
 * this one, from the prototype's `src/guides/` with the copy fixes of the port. Prices are never written
 * there: each treatment names its line on the WooCommerce price list. Empty while the guides are switched
 * off (config/features.ts), so no page is made for them.
 */
export const GUIDES = Object.fromEntries((FEATURES.categoryGuides ? [injectables, skin, body, veins, hair] as unknown as GuideContent[] : []).map((g) => [g.slug, g])) as Record<string, GuideContent>;

/** The day the guides' words were last changed, shown under the heading and given to search engines. */
export const GUIDES_UPDATED = { iso: "2026-12-29", text: "December 29, 2026" };
