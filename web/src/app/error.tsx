"use client";

import { ErrorView } from "@/components/error/error-view";
import { withBase } from "@/lib/base-path";

/**
 * A page outside the site's own layout (the sale pages, the operators' page) that failed in the browser: the same
 * automatic reload and message as inside the site, with the logo above it, linking home.
 */
export default function RootError({ error }: { error: unknown; retry: () => void }) {
  return (
    <>
      <header className="nf-bare px-[var(--gx)]">
        <a href={withBase("/")} aria-label="NewDermaMed home" className="inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element -- the logo file, as in the site header */}
          <img src={withBase("/assets/icons/logo-color.svg")} alt="NewDermaMed" width={168} height={40} className="h-10 w-auto" />
        </a>
      </header>
      <ErrorView error={error} />
    </>
  );
}
