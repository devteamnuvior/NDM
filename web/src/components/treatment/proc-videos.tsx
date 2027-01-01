import { YouTubeVideo } from "@/components/ui/youtube-video";
import { videoKey, type SiteVideo } from "@/config/videos";

/**
 * The About videos, under the section's tag and above its heading: one large video on the left and two smaller ones on
 * the right (phones: the large one, then the two side by side); with five, the last two sit side by side below them
 * (user, 2026-12-31: always three, up to five). Four are two by two; two sit side by side and one stands alone.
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
  if (rest.length === 1 || rest.length === 3)
    return (
      <div className={`${wrap} grid gap-7 md:grid-cols-2 md:gap-6`} style={delay}>
        {items.map((v) => (
          <YouTubeVideo key={videoKey(v)} video={v} dark={dark} big />
        ))}
      </div>
    );
  const pair = "grid grid-cols-2 gap-4";
  return (
    <div className={`${wrap} grid gap-5 lg:gap-7`} style={delay}>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <YouTubeVideo video={first} dark={dark} big />
        <div className={`${pair} lg:grid-cols-1 lg:gap-5`}>
          {rest.slice(0, 2).map((v) => (
            <YouTubeVideo key={videoKey(v)} video={v} dark={dark} />
          ))}
        </div>
      </div>
      {rest.length > 2 && (
        <div className={`${pair} lg:gap-6`}>
          {rest.slice(2).map((v) => (
            <YouTubeVideo key={videoKey(v)} video={v} dark={dark} />
          ))}
        </div>
      )}
    </div>
  );
}
