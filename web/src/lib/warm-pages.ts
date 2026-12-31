import "server-only";
import { withBase } from "@/lib/base-path";

/**
 * After a WordPress save the stored pages are marked old, and each page shows its old copy to one more visit
 * while a new copy is made behind it (see /api/revalidate). For these pages the server makes that visit
 * itself, so no visitor sees an old price on them (user, 2026-12-31). Other pages are not loaded here: there are
 * well over a hundred, and each new copy asks WordPress again.
 */
const WARM_PAGES = ["/", "/pricing", "/promotion"];

/** Saves often come in a row (a product and its options): the pages are loaded once, this long after the last one. */
const WAIT_MS = 1000;
/** How long one page may take before it is given up. */
const LIMIT_MS = 15_000;

let timer: ReturnType<typeof setTimeout> | undefined;

/** The site as this server reaches itself: `next start` puts the port it listens on in PORT. */
function ownAddress(): string {
  return `http://127.0.0.1:${process.env.PORT || "3000"}`;
}

async function warm(): Promise<void> {
  for (const page of WARM_PAGES) {
    try {
      const answer = await fetch(ownAddress() + withBase(page), { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(LIMIT_MS) });
      await answer.arrayBuffer();
    } catch {
      /* a page that could not be loaded now is made again on its next visit, as before */
    }
  }
}

/**
 * Loads the main pages shortly after the last "something changed" signal. It lives in this server's memory,
 * which is enough for the one `next start` process the site runs as; a restart only loses a pending round.
 */
export function warmPagesSoon(): void {
  clearTimeout(timer);
  timer = setTimeout(() => void warm(), WAIT_MS);
  timer.unref?.();
}
