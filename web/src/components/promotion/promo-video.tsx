import { YouTubeVideo } from "@/components/ui/youtube-video";
import { videoKey, type SiteVideo } from "@/config/videos";

/**
 * The Promotions page's videos, right under the page header: one is a single wide video, more sit in a grid
 * (three across on wide screens, one per row on phones). Nothing when the page has no video.
 */
export function PromoVideo({ videos }: { videos: SiteVideo[] }) {
  if (!videos.length) return null;
  const one = videos.length === 1;
  return (
    <section aria-label="Watch" className="relative z-10 bg-ndm-paper px-[var(--gx)] pt-[clamp(8px,2vw,24px)] pb-[clamp(40px,5vw,72px)]">
      <div className={one ? "mx-auto max-w-[920px]" : "mx-auto grid max-w-[1180px] gap-8 md:grid-cols-3 md:gap-6"}>
        {videos.map((v) => (
          <YouTubeVideo key={videoKey(v)} video={v} big={one} />
        ))}
      </div>
    </section>
  );
}
