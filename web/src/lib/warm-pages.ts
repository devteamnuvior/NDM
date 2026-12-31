import "server-only";
import { APTOS_SLUG } from "@/config/aptos";
import { withBase } from "@/lib/base-path";
import { CONCERN_FOLDER, concernPath, procedurePath } from "@/lib/post-paths";
import { wpFetch } from "@/lib/wordpress/client";
import type { WPConcernSummary } from "@/types/concern";
import type { WPProcedureSummary } from "@/types/procedure";

/**
 * After a WordPress save the stored pages are marked old, and each page shows its old copy to one more visit
 * while a new copy is made behind it (see /api/revalidate). The server makes that visit itself (user,
 * 2026-12-31): the main pages first, then every concern and procedure page, so neither a visitor nor an editor
 * checking a save meets an old copy once the round is through.
 */
const FIRST_PAGES = ["/", "/pricing", "/promotion", "/procedures", `/${CONCERN_FOLDER}`, `/${APTOS_SLUG}`];

/** Saves often come in a row (a product and its options): a round starts this long after the last one. */
const WAIT_MS = 1000;
/** How long one request may take before the page is given up. */
const LIMIT_MS = 15_000;
/** While a page's new copy is being made, it is asked again this often, at most this many times. */
const AGAIN_MS = 300;
const TRIES = 40;
/** A round that is still going after this long is given up (the pages left are made on their next visit). */
const ROUND_MS = 15 * 60_000;

let timer: ReturnType<typeof setTimeout> | undefined;
/** Counts the signals: a round stops as soon as a later signal came, and the later one's round starts over. */
let latest = 0;

/** The site as this server reaches itself: `next start` puts the port it listens on in PORT. */
function ownAddress(): string {
  return `http://127.0.0.1:${process.env.PORT || "3000"}`;
}

const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Every published concern and procedure page, asked from WordPress now (not from a stored list, which is old too). */
async function postPages(): Promise<string[]> {
  const [concerns, procedures] = await Promise.all([
    wpFetch<WPConcernSummary[]>("ndm/v1/concerns")
      .then((r) => r.data.map((c) => concernPath(c.slug, c.parents)))
      .catch(() => []),
    wpFetch<WPProcedureSummary[]>("ndm/v1/procedures")
      .then((r) => r.data.map((p) => procedurePath(p.type, p.slug, p.parents)))
      .catch(() => []),
  ]);
  return [...concerns, ...procedures];
}

/**
 * Loads one page until the server answers with a copy that is not old. One page at a time on purpose: the old
 * copy comes back at once while the new one is made behind it, so without the wait every page of the site would
 * be made at the same moment. Answers "made" (it was old and a new copy was made), "fresh" (nothing to do),
 * "left" (it could not be loaded or took too long) or "stop" (a later signal came, or the round ran out of time).
 */
async function warmPage(page: string, round: number, until: number): Promise<"made" | "fresh" | "left" | "stop"> {
  let old = false;
  for (let i = 0; i < TRIES; i++) {
    if (round !== latest || Date.now() > until) return "stop";
    try {
      const answer = await fetch(ownAddress() + withBase(page), { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(LIMIT_MS) });
      await answer.arrayBuffer();
      if (answer.headers.get("x-nextjs-cache") !== "STALE") return old ? "made" : "fresh";
      old = true;
    } catch {
      /* a page that could not be loaded now is made again on its next visit, as before */
      return "left";
    }
    await sleep(AGAIN_MS);
  }
  return "left";
}

async function warm(round: number): Promise<void> {
  const started = Date.now();
  const until = started + ROUND_MS;
  const pages = [...new Set([...FIRST_PAGES, ...(await postPages())])];
  const count = { made: 0, fresh: 0, left: 0 };
  let stopped = false;
  for (const page of pages) {
    const result = await warmPage(page, round, until);
    if (result === "stop") {
      stopped = true;
      break;
    }
    count[result] += 1;
  }
  /* one line per round in the server's log: the only trace of this work */
  console.log(
    `[warm] ${stopped ? "stopped" : "done"} in ${Math.round((Date.now() - started) / 1000)} s: ${count.made} of ${pages.length} pages made again, ${count.fresh} already fresh, ${count.left} left`,
  );
}

/**
 * Starts a round shortly after the last "something changed" signal. It lives in this server's memory, which is
 * enough for the one `next start` process the site runs as; a restart only loses a round in progress.
 */
export function warmPagesSoon(): void {
  const round = ++latest;
  clearTimeout(timer);
  timer = setTimeout(() => void warm(round), WAIT_MS);
  timer.unref?.();
}
