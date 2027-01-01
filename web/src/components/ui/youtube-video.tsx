"use client";

import { useState } from "react";
import { videoCover, videoEmbedUrl, videoFile, videoPoster, videoTime, type SiteVideo } from "@/config/videos";

interface YouTubeVideoProps {
  video: SiteVideo;
  /** On a dark band: white caption. */
  dark?: boolean;
  /** The large card of a group: larger play button and caption. */
  big?: boolean;
  /** No words under the frame: the section around it says them. */
  bare?: boolean;
  className?: string;
}

/**
 * One video, 16:9, with its tag, title and length under it. No player and no video data loads with the page:
 * the frame shows the video's cover with a play button, and the player takes its place, playing, when it is
 * pressed. A YouTube video plays in YouTube's player (its no-cookie domain); a video kept on our own server
 * (`file`) plays in the browser's own player. The cover is a plain lazy image.
 */
export function YouTubeVideo({ video: v, dark = false, big = false, bare = false, className = "" }: YouTubeVideoProps) {
  const [playing, setPlaying] = useState(false);
  const time = videoTime(v.length);
  const file = videoFile(v);
  return (
    <figure className={`text-left ${className}`}>
      <div className={`relative aspect-video overflow-hidden rounded-[18px] bg-[#0B1B29] ${dark ? "shadow-[0_0_0_1px_rgba(255,255,255,.12),0_30px_60px_-36px_rgba(0,0,0,.8)]" : "shadow-[0_0_0_1px_rgba(27,36,43,.08),0_30px_60px_-40px_rgba(27,36,43,.45)]"}`}>
        {playing && file ? (
          <video src={file} poster={videoPoster(v)} title={v.title} controls autoPlay playsInline preload="auto" className="absolute inset-0 h-full w-full bg-black" />
        ) : playing ? (
          <iframe
            src={`${videoEmbedUrl(v.id ?? "")}?autoplay=1&rel=0`}
            title={v.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${v.title}${time ? `, ${time}` : ""}`}
            className="group absolute inset-0 block h-full w-full cursor-pointer focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ndm-sky"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- the video's cover (YouTube's image server, or beside the file on our server); YouTube's smaller cover when the large one is missing */}
            <img
              src={videoPoster(v)}
              alt=""
              loading="lazy"
              decoding="async"
              onError={(e) => {
                const img = e.currentTarget;
                if (v.id && !img.src.includes("hqdefault")) img.src = videoCover(v.id, "hqdefault");
              }}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-[var(--e-out)] group-hover:scale-[1.03] motion-reduce:transition-none"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,16,26,0)_62%,rgba(6,16,26,.55)_100%)]" />
            {/* centred with `transform`, not the translate utilities: the hover state scales it */}
            <span
              aria-hidden="true"
              className={`absolute top-1/2 left-1/2 grid [transform:translate(-50%,-50%)] place-items-center border border-white/[.22] bg-[rgba(8,20,32,.62)] text-white shadow-[0_14px_30px_-12px_rgba(0,0,0,.6)] backdrop-blur-[8px] transition-[transform,background-color,border-color] duration-300 ease-[var(--e-out)] group-hover:border-ndm-deep group-hover:bg-ndm-deep group-hover:[transform:translate(-50%,-50%)_scale(1.06)] motion-reduce:transition-none ${
                big ? "h-12 w-[68px] rounded-[14px]" : "h-[38px] w-[54px] rounded-[12px]"
              }`}
            >
              <svg width={big ? 22 : 18} height={big ? 22 : 18} viewBox="0 0 24 24" fill="currentColor" className="translate-x-[1px]">
                <path d="M7 4.8v14.4a1 1 0 0 0 1.52.85l11.5-7.2a1 1 0 0 0 0-1.7L8.52 3.95A1 1 0 0 0 7 4.8Z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      {!bare && <figcaption className={`flex items-baseline justify-between gap-3 ${big ? "mt-3.5" : "mt-3"}`}>
        <span className="min-w-0">
          <span className={`block font-inter font-semibold tracking-[.14em] uppercase ${dark ? "text-ndm-sky" : "text-ndm-deep"} ${big ? "text-[11.5px]" : "text-[10.5px]"}`}>{v.tag}</span>
          <span className={`mt-1 block font-aeonik leading-[1.2] tracking-[-0.01em] ${dark ? "text-white" : "text-ndm-ink"} ${big ? "text-[clamp(20px,1.8vw,26px)]" : "text-[clamp(16px,1.25vw,18px)]"}`}>{v.title}</span>
        </span>
        {time && <span className={`shrink-0 font-inter tabular-nums ${dark ? "text-white/65" : "text-ndm-muted"} ${big ? "text-[13.5px]" : "text-[12.5px]"}`}>{time}</span>}
      </figcaption>}
    </figure>
  );
}
