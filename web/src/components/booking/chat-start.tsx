"use client";

import { useState, type FormEvent } from "react";
import { BookChat } from "@/components/booking/book-chat";
import { withBase } from "@/lib/base-path";
import { keepOpenChat } from "@/lib/chat/open-chat";

/**
 * "Chat with our team" from the site's chat button (user, 2026-11-29): a chat without the consultation form.
 * Only a first name is asked; the operators see it with the page the visitor is on. Shown in the booking pop-up.
 */
export function ChatStart({ thanksId, onBook }: { thanksId?: string; onBook: () => void }) {
  const [first, setFirst] = useState("");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const start = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = first.trim();
    if (busy) return;
    if (!name) {
      setErr("Please enter your first name.");
      return;
    }
    const hp = new FormData(e.currentTarget).get("ndm_hp");
    setBusy(true);
    setErr("");
    try {
      const answer = await fetch(withBase("/api/chat/open"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ first: name, page: window.location.pathname, company: typeof hp === "string" ? hp : "" }) });
      const result = (await answer.json().catch(() => null)) as { ok?: boolean; token?: string; reason?: string; message?: string } | null;
      if (answer.ok && result?.ok && typeof result.token === "string") {
        keepOpenChat({ token: result.token, first: name, visia: false, direct: true });
        setToken(result.token);
        return;
      }
      setErr(result?.reason === "offline" ? "Our team is not online right now. Book a free consultation and we’ll contact you." : result?.message || "The chat could not be opened. Please try again.");
    } catch {
      setErr("The chat could not be opened. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (token) return <BookChat key={token} token={token} first={first.trim()} visia={false} direct thanksId={thanksId} onGone={() => setToken("")} />;

  return (
    <form onSubmit={start} className="bstart flex min-w-0 flex-1 flex-col font-inter" noValidate>
      <span className="bnext-pill bstart-pill">
        <i aria-hidden="true" />
        Online now
      </span>
      <p id={thanksId} className="mt-3 font-aeonik text-[clamp(26px,2.4vw,32px)] leading-[1.1] tracking-[-0.02em] text-ndm-ink">
        Chat with us <em className="text-ndm-deep">now</em>
      </p>
      <p className="mt-2 text-[14.5px] leading-[1.5] text-ndm-muted">Tell us your first name and ask us anything.</p>
      <label className="mt-5 block text-[13px] font-semibold text-ndm-ink">
        First name
        <input name="first" value={first} onChange={(e) => setFirst(e.target.value)} maxLength={40} autoComplete="given-name" required className="mt-1.5 h-12 w-full rounded-[14px] border border-ndm-ink/15 bg-white px-3.5 text-[16px] text-ndm-ink outline-hidden transition-shadow focus:border-ndm-deep focus:shadow-[0_0_0_4px_rgb(var(--site-mid-rgb)/.18)]" />
      </label>
      {/* left empty by people, filled in by form-filling robots */}
      <input type="text" name="ndm_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
      <p role="alert" className="mt-2 min-h-[19px] text-[13px] leading-[19px] text-[#B4351F]">
        {err}
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" disabled={busy} aria-busy={busy || undefined} className="bchat-send">
          {busy ? "Opening…" : "Start chat"}
        </button>
        <button type="button" onClick={onBook} className="text-[14px] font-semibold text-ndm-deep hover:underline">
          Or book a free consultation
        </button>
      </div>
    </form>
  );
}
