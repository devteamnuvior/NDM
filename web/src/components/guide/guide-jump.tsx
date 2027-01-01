"use client";

import type { MouseEvent, ReactNode } from "react";
import { byId } from "@/lib/dom";
import { scrollToY } from "@/lib/smooth-scroll";

/** A link to a section of the page, which scrolls there and stops below the header and the section bar. */
export function GuideJump({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const go = (e: MouseEvent) => {
    const el = byId(to);
    if (!el) return;
    e.preventDefault();
    scrollToY(el.getBoundingClientRect().top + window.scrollY - 170);
  };
  return (
    <a href={`#${to}`} onClick={go} className={className}>
      {children}
    </a>
  );
}
