"use client";

import { useEffect, useRef } from "react";
import { BOOK_ONLINE_URL } from "@/config/booking";
import { scrollToY } from "@/lib/smooth-scroll";

/**
 * The clinic's online booking calendar (AestheticsPro) as a frame in the page. While it loads, the
 * calendar takes the keyboard focus, and the browser then scrolls the page down to it, past the page's
 * heading. Until the visitor touches the page (or shortly after the frame has loaded) the page is put
 * back where it was. A page that opens already scrolled (Back, a reload) is left alone. The frame gets
 * its address only once this watch is in place, so a calendar that loads fast cannot get ahead of it.
 */
export function BookFrame() {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    if (window.scrollY > 4) {
      el.src = BOOK_ONLINE_URL;
      return;
    }
    let done = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      window.removeEventListener("scroll", back);
      for (const e of INPUTS) window.removeEventListener(e, stop, true);
      el.removeEventListener("load", loaded);
    };
    const back = () => {
      if (!done && window.scrollY > 0) scrollToY(0, true);
    };
    /* the calendar may focus once more after it has loaded */
    const loaded = () => {
      clearTimeout(timer);
      timer = setTimeout(stop, 2500);
    };
    window.addEventListener("scroll", back, { passive: true });
    for (const e of INPUTS) window.addEventListener(e, stop, { capture: true, passive: true });
    el.addEventListener("load", loaded);
    el.src = BOOK_ONLINE_URL;
    timer = setTimeout(stop, 15_000);
    return stop;
  }, []);

  return <iframe ref={frame} title="NewDermaMed online booking calendar" allowFullScreen className="relative block size-full border-0" />;
}

const INPUTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
