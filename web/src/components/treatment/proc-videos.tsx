import { YouTubeVideo } from "@/components/ui/youtube-video";
import { videoKey, type SiteVideo } from "@/config/videos";

/**
 * The About videos, under the section's tag and above its heading. The layout follows the number of videos:
 * one is a single wide video, two sit side by side (stacked on phones), three or more are one large video on
 * the left and the others smaller on the right (phones: the large one, then the others two across).
 * `dark`: the section is the dark band.
 */
export function ProcVideos({ items, dark = false }: { items: SiteVideo[]; dark?: boolean }) {
  const [first, ...rest] = items;
  const wrap = "rv mt-[clamp(20px,3vh,32px)] mb-[clamp(56px,8vh,88px)] text-left";
  const delay = { transitionDelay: ".04s" };
  if (!rest.length)
    return (
      <div className={`${wrap} mx-auto max-w-[860px]`} style={delay}>
        <YouTubeVideo video={first} dark={dark} big />
      </div>
    );
  if (rest.length === 1)
    return (
      <div className={`${wrap} grid gap-7 md:grid-cols-2 md:gap-6`} style={delay}>
        {items.map((v) => (
          <YouTubeVideo key={videoKey(v)} video={v} dark={dark} big />
        ))}
      </div>
    );
  return (
    <div className={`${wrap} grid gap-5 lg:grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)] lg:items-start lg:gap-6`} style={delay}>
      <YouTubeVideo video={first} dark={dark} big />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-1 lg:gap-5">
        {rest.map((v) => (
          <YouTubeVideo key={videoKey(v)} video={v} dark={dark} />
        ))}
      </div>
    </div>
  );
}
