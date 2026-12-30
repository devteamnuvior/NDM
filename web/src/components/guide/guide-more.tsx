"use client";

import { useId, useState, type ReactNode } from "react";

/**
 * On phones the longer text of a treatment is folded behind "Read more", so a guide of thirty treatments
 * stays readable; from `md` up it always shows. The text is in the page either way.
 */
export function GuideMore({ name, children }: { name: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <div id={id} className={open ? "" : "max-md:hidden"}>
        {children}
      </div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="mt-4 inline-flex min-h-11 items-center gap-2 font-inter text-[15px] font-medium text-ndm-deep md:hidden">
        {open ? "Show less" : "Read more"}
        <span className="sr-only"> about {name}</span>
        <span aria-hidden="true" className="text-[18px] leading-none">
          {open ? "–" : "+"}
        </span>
      </button>
    </>
  );
}
