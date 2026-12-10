import type { ReactNode } from "react";
import { withBase } from "@/lib/base-path";
import type { ProcVideo } from "@/types/treatment";

const PvIcon = ({ children, size = 16 }: { children: ReactNode; size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

/**
 * One video frame: the cover, a play button in the middle and a control bar (play, sound, time, progress, full screen),
 * with the tag, title and length under it. The videos are added later; until then a frame is a button that does nothing more.
 */
function PvVideo({ v, big = false }: { v: ProcVideo; big?: boolean }) {
  return (
    <button type="button" className={`pv-card group ${big ? "" : "pv-sm"}`} aria-label={`Play video: ${v.title}, ${v.time}`}>
      <span className="pv-frame aspect-video">
        {/* eslint-disable-next-line @next/next/no-img-element -- the cover's own file, as in the prototype */}
        <img src={withBase(v.img)} alt="" loading="lazy" decoding="async" className="pv-pic absolute inset-0 h-full w-full object-cover" />
        <span aria-hidden="true" className="pv-shade absolute inset-0" />
        {/* centred with `transform`, not the translate utilities: the hover rule sets `transform` (translate and scale) */}
        <span aria-hidden="true" className="pv-play absolute top-1/2 left-1/2 grid [transform:translate(-50%,-50%)] place-items-center text-white">
          <svg width={big ? 22 : 18} height={big ? 22 : 18} viewBox="0 0 24 24" fill="currentColor" className="translate-x-[1px]">
            <path d="M7 4.8v14.4a1 1 0 0 0 1.52.85l11.5-7.2a1 1 0 0 0 0-1.7L8.52 3.95A1 1 0 0 0 7 4.8Z" />
          </svg>
        </span>
        <span aria-hidden="true" className={`pv-ctrl absolute inset-x-0 bottom-0 flex items-center text-white/90 ${big ? "gap-3 px-4 pb-3.5" : "gap-2 px-3 pb-2.5"}`}>
          <PvIcon size={big ? 15 : 12}>
            <path d="M7 4.8v14.4l11.5-7.2Z" fill="currentColor" />
          </PvIcon>
          {big && (
            <PvIcon size={16}>
              <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
              <path d="M15.5 9a4 4 0 0 1 0 6" />
            </PvIcon>
          )}
          <span className={`font-inter text-white/80 tabular-nums ${big ? "text-[12px]" : "text-[10.5px]"}`}>0:00 / {v.time}</span>
          <span className="pv-bar flex-1">
            <i />
          </span>
          <PvIcon size={big ? 15 : 12}>
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </PvIcon>
        </span>
      </span>
      <span className={`flex items-baseline justify-between gap-3 ${big ? "mt-3.5" : "mt-2.5"}`}>
        <span className="min-w-0">
          <span className={`block font-inter font-semibold tracking-[.14em] text-ndm-sky uppercase ${big ? "text-[11.5px]" : "text-[10.5px]"}`}>{v.tag}</span>
          <span className={`mt-1 block font-aeonik leading-[1.2] tracking-[-0.01em] text-white ${big ? "text-[clamp(20px,1.8vw,26px)]" : "text-[clamp(16px,1.25vw,18px)]"}`}>{v.title}</span>
        </span>
        <span className={`shrink-0 font-inter text-white/65 tabular-nums ${big ? "text-[13.5px]" : "text-[12.5px]"}`}>{v.time}</span>
      </span>
    </button>
  );
}

/**
 * The About videos, under the section's tag and above its heading: one large video on the left and two smaller ones
 * on the right (phones: the large one, then the two side by side). Styles: `.pv-*` in page-botox.css.
 */
export function ProcVideos({ items }: { items: ProcVideo[] }) {
  const [first, ...rest] = items;
  return (
    <div className="rv mt-[clamp(20px,3vh,32px)] mb-[clamp(56px,8vh,88px)] grid gap-5 text-left lg:grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)] lg:items-start lg:gap-6" style={{ transitionDelay: ".04s" }}>
      <PvVideo v={first} big />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-1 lg:gap-5">
        {rest.map((v) => (
          <PvVideo key={v.title} v={v} />
        ))}
      </div>
    </div>
  );
}
