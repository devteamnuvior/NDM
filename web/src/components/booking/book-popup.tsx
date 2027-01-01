"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { IconClose } from "@/components/ui/icons";
import { TwoTone } from "@/components/ui/two-tone";
import { ACTIONS } from "@/config/routes";
import { hasOpenChat, LIVE_CHAT_EVENT, onOpenChatChange } from "@/lib/chat/open-chat";
import { lockScroll } from "@/lib/scroll-lock";

/* The form's code is not part of the page's first download (the home page already has it for its booking
   section). It is fetched ahead of the first opening: a few seconds after the page settles, or as soon as the
   pointer or a finger reaches a Book link. The pop-up opens only once the form is ready, so it never shows its
   heading alone with the form arriving after it (user, 2026-11-29). */
const loadForm = () => import("@/components/booking/book-form");
const BookForm = dynamic(() => loadForm().then((m) => m.BookForm), { ssr: false });
/* "Chat with our team" from the site's chat button: a chat without the form (it rides in the same download) */
const ChatStart = dynamic(() => import("@/components/booking/chat-start").then((m) => m.ChatStart), { ssr: false });


/**
 * Booking pop-up: any "Book Free Consultation" link (href "#/book") on any page opens the booking form.
 * A centred card on desktop, a bottom sheet on phones; Escape, the dimmed page or the close button shut
 * it, and focus returns to the link that opened it.
 */
export function BookPopup() {
  const [open, setOpen] = useState(false);
  const [run, setRun] = useState(0); /* a fresh form every time the pop-up opens */
  /* "chat": the chat-only start (a first name, then the chat); "form": the consultation form */
  const [mode, setMode] = useState<"form" | "chat">("form");
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  /* a chat this tab still has open: while the pop-up is closed, a small pill leads back to it */
  const chatOpen = useSyncExternalStore(onOpenChatChange, hasOpenChat, () => false);
  const backToChat = () => {
    opener.current = null;
    setMode("form");
    setRun((x) => x + 1);
    const show = () => setTimeout(() => setOpen(true), 40);
    loadForm().then(show, show);
  };

  const close = useCallback(() => {
    setOpen(false);
    const b = opener.current;
    requestAnimationFrame(() => {
      if (b && b.isConnected) b.focus({ preventScroll: true });
    });
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.<HTMLElement>(`a[href="${ACTIONS.book}"]`);
      if (!a) return;
      e.preventDefault();
      opener.current = a;
      setMode("form");
      setRun((x) => x + 1);
      /* open when the form's code is here and the form has been drawn (a moment later); a failed download opens anyway */
      const show = () => setTimeout(() => setOpen(true), 40);
      loadForm().then(show, show);
    };
    /* fetch the form early: when a Book link is about to be used, or once the page has been quiet for a while */
    const near = (e: Event) => {
      if ((e.target as Element | null)?.closest?.(`a[href="${ACTIONS.book}"]`)) void loadForm().catch(() => undefined);
    };
    const idle = setTimeout(() => void loadForm().catch(() => undefined), 4000);
    /* the site's chat button asks for the chat-only start */
    const onLiveChat = () => {
      opener.current = null;
      setMode("chat");
      setRun((x) => x + 1);
      setTimeout(() => setOpen(true), 40);
    };
    window.addEventListener(LIVE_CHAT_EVENT, onLiveChat);
    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", near, { passive: true });
    document.addEventListener("touchstart", near, { passive: true });
    document.addEventListener("focusin", near);
    return () => {
      clearTimeout(idle);
      window.removeEventListener(LIVE_CHAT_EVENT, onLiveChat);
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", near);
      document.removeEventListener("touchstart", near);
      document.removeEventListener("focusin", near);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const t = setTimeout(() => box.current?.querySelector("input")?.focus({ preventScroll: true }), 140);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open, close]);

  return (
    <>
      {chatOpen && !open && (
        <button type="button" onClick={backToChat} className="bchat-back font-inter">
          <i aria-hidden="true" />
          Back to your chat
        </button>
      )}
      <div className={`book-pop fixed inset-0 z-[95] ${open ? "is-on" : ""}`} aria-hidden={!open} inert={!open}>
        <div className="book-scrim absolute inset-0 bg-[#0B0F13]/55 backdrop-blur-[6px]" onClick={close} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center sm:inset-0 sm:items-center sm:p-6">
          <div
            ref={box}
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-pop-title"
            data-lenis-prevent=""
            className="book-card pointer-events-auto relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[24px] bg-white px-[clamp(20px,2.4vw,32px)] pt-5 pb-[max(22px,env(safe-area-inset-bottom))] shadow-[0_40px_80px_-30px_rgba(11,15,19,.6)] sm:max-w-[680px] sm:rounded-[20px] sm:pt-[clamp(20px,2.4vw,32px)]"
          >
            <span aria-hidden="true" className="absolute top-2.5 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-ndm-ink/15 sm:hidden" />
            <button type="button" onClick={close} aria-label="Close booking form" className="absolute top-3 right-3 z-[1] grid size-10 place-items-center rounded-full text-ndm-ink transition-colors hover:bg-ndm-mist sm:top-4 sm:right-4">
              <IconClose />
            </button>
            <TwoTone
              id="book-pop-title"
              className="pr-10"
              size="text-[20px] sm:text-[clamp(22px,2.3vw,31px)]"
              lead={
                <>
                  Book a free consultation
                  <br />
                </>
              }
              strong="in a few short steps"
            />
            <div className="mt-3.5 flex sm:mt-5">{run > 0 && (mode === "chat" ? <ChatStart key={run} thanksId="book-pop-title" onBook={() => setMode("form")} /> : <BookForm key={run} thanksId="book-pop-title" dock />)}</div>
          </div>
        </div>
      </div>
    </>
  );
}
