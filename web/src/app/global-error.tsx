"use client";

import { useReloadOnce } from "@/components/error/error-view";
import { withBase } from "@/lib/base-path";

const PAPER = "#FAFAF8";
const INK = "#1B242B";
const MUTED = "#5A646C";
const DEEP = "#0F80C3";

/**
 * The last resort: a failure the error pages inside the layouts could not catch (the root layout itself, or the
 * router). It replaces the whole document, without the site's stylesheet, so its few styles are written here. Like
 * the others it loads the page again once by itself and shows the message only if that fails too.
 */
export default function GlobalError({ error }: { error: unknown; retry: () => void }) {
  const shown = useReloadOnce(error);
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", background: PAPER, color: INK, fontFamily: 'Manrope, "Helvetica Neue", Arial, sans-serif' }}>
        <title>NewDermaMed</title>
        {shown && (
          <main style={{ boxSizing: "border-box", maxWidth: 640, margin: "0 auto", padding: "clamp(72px, 16vh, 160px) 24px 64px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the logo file, as in the site header */}
            <img src={withBase("/assets/icons/logo-color.svg")} alt="NewDermaMed" width={168} height={40} style={{ height: 40, width: "auto" }} />
            <h1 style={{ margin: "40px 0 0", fontFamily: "Fraunces, Georgia, serif", fontWeight: 400, fontSize: "clamp(34px, 6vw, 52px)", lineHeight: 1.08, letterSpacing: "-0.035em" }}>
              This page did not
              <br />
              <span style={{ color: DEEP, fontStyle: "italic" }}>load properly</span>
            </h1>
            <p style={{ margin: "20px 0 0", maxWidth: "46ch", fontSize: 16, lineHeight: 1.65, color: MUTED }}>A connection problem stopped the page before it finished. Loading it again usually fixes it.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 32 }}>
              <button type="button" onClick={() => window.location.reload()} style={{ appearance: "none", border: 0, borderRadius: 999, padding: "14px 26px", background: DEEP, color: "#fff", font: "600 15px/1 inherit", fontFamily: "inherit", cursor: "pointer" }}>
                Reload page
              </button>
              <a href={withBase("/")} style={{ borderRadius: 999, padding: "13px 25px", border: "1px solid rgba(27,36,43,.22)", color: INK, font: "600 15px/1 inherit", fontFamily: "inherit", textDecoration: "none" }}>
                Back to home
              </a>
            </div>
          </main>
        )}
      </body>
    </html>
  );
}
