"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TwoTone } from "@/components/ui/two-tone";
import { CLINICS } from "@/config/site";
import { tel } from "@/lib/routes";

/** Where the browser keeps "this address was reloaded after a failure, and when" for the tab. */
const KEY = "ndm-error-reload";
/** A second failure of the same address within this time is shown, not reloaded again (no loop). */
const AGAIN_MS = 60_000;

/** True when this address was reloaded after a failure a moment ago, or when the browser cannot remember it. */
function reloadedJustNow(): boolean {
  try {
    const kept = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as { path?: string; at?: number } | null;
    return !!kept && kept.path === window.location.pathname && Date.now() - (kept.at ?? 0) < AGAIN_MS;
  } catch {
    return true;
  }
}

/**
 * A page that failed in the browser is loaded again once, by itself: a full page load succeeds where an in-site
 * navigation can fail (the server's stored copy was just dropped after a WordPress save, the site was restarted, or the
 * tab is older than the last deploy). False while that reload is on its way; true when the same address failed again
 * within a minute, and the visitor should see the message instead.
 */
export function useReloadOnce(error: unknown): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    console.error(error);
    if (!reloadedJustNow()) {
      try {
        window.sessionStorage.setItem(KEY, JSON.stringify({ path: window.location.pathname, at: Date.now() }));
        window.location.reload();
        return;
      } catch {
        /* nothing can be remembered: show the message, never reload in a loop */
      }
    }
    setShown(true); // eslint-disable-line react-hooks/set-state-in-effect -- what was reloaded is only known in the browser
  }, [error]);
  return shown;
}

/**
 * What a visitor sees when a page failed in the browser and the automatic reload did not help: calm, in the 404's
 * layout, with a way to load the page again, the way home and both clinics' phone numbers. While the automatic
 * reload is on its way it is an empty page in the page colour, so no message flashes by.
 */
export function ErrorView({ error }: { error: unknown }) {
  const shown = useReloadOnce(error);
  if (!shown) return <main aria-busy="true" className="min-h-screen bg-ndm-paper" />;
  return (
    <main data-page="error" className="nf relative">
      <section aria-labelledby="ef-title" className="nf-hero relative z-10 min-h-[70vh] bg-ndm-paper px-[var(--gx)]">
        <div className="mx-auto w-full max-w-[1180px]">
          <Eyebrow>Something went wrong</Eyebrow>
          <TwoTone
            as="h1"
            id="ef-title"
            className="mt-5"
            size="text-[clamp(38px,4.4vw,64px)]"
            lead={
              <>
                This page did not
                <br />
              </>
            }
            strong="load properly"
          />
          <p className="mt-5 max-w-[46ch] font-inter text-[16px] leading-[1.65] text-ndm-muted">A connection problem stopped the page before it finished. Loading it again usually fixes it.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button v="ink" type="button" onClick={() => window.location.reload()}>
              Reload page
            </Button>
            <Button href="/" v="line">
              Back to home
            </Button>
          </div>
          <p className="nf-help">
            Prefer to talk?{" "}
            {CLINICS.map((c, i) => (
              <span key={c.name}>
                {i > 0 && <span aria-hidden="true"> · </span>}
                {c.name}{" "}
                <a href={tel(c.phone)} className="nf-tel">
                  {c.phone}
                </a>
              </span>
            ))}
          </p>
        </div>
      </section>
    </main>
  );
}
