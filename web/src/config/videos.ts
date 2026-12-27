/**
 * The YouTube videos shown on the site's pages: one list per page address, in the order they show.
 * To add a video, add a row to its page's list; the layout follows the list (components/ui/youtube-video.tsx,
 * components/treatment/proc-videos.tsx) and the structured data is written from it (lib/seo.ts `videoObjects`).
 *
 * Every value is the video's own on YouTube (read 2026-12-27): `title` without the channel's " | NewDermaMed"
 * ending, `description` its first paragraph, `uploaded` its upload date and `length` its running time.
 * Never guess a date: read it from the video's page.
 */
export interface SiteVideo {
  /** The video's id on YouTube (the `v=` part of its address). */
  id: string;
  /** The caption under the video, the player's title and the name in the structured data. */
  title: string;
  /** The small tag above the caption. */
  tag: string;
  /** The first paragraph of the video's description on YouTube, for search engines. */
  description: string;
  /** Upload date and time as YouTube gives it (ISO 8601). */
  uploaded: string;
  /** Running time as YouTube gives it (ISO 8601 duration, "PT1M22S"). */
  length: string;
  /**
   * Where on a procedure page the video sits: "about" (the default) in the About section, with the treatment
   * overview and what to expect; "faq" beside the questions. Other pages show their list in one place.
   */
  place?: "about" | "faq";
}

export const PAGE_VIDEOS: Record<string, SiteVideo[]> = {
  "/injectables/mesotherapy-skin-boosters": [
    {
      id: "h7bFqBHoe64",
      title: "What Is a Skin Booster? Skin Boosters & Mesotherapy",
      tag: "Introduction",
      description: "What is a skin booster, and how does mesotherapy compare? The NewDermaMed Scientific Department in Toronto explains how these light injectable treatments work on the quality of your skin.",
      uploaded: "2026-12-18T15:14:32-08:00",
      length: "PT1M22S",
    },
    {
      id: "0GT5uG60U5Q",
      title: "Skin Boosters Step by Step: Before, During & After",
      tag: "Step by step",
      description: "Your skin booster journey, step by step: how to prepare, what happens during your session, aftercare, and how many sessions you may need. From the NewDermaMed Scientific Department in Toronto.",
      uploaded: "2026-12-18T15:14:27-08:00",
      length: "PT1M38S",
    },
    {
      id: "78ov5BwBabs",
      title: "Skin Boosters & Mesotherapy FAQ: 8 Questions Answered",
      tag: "FAQ",
      description: "Skin booster and mesotherapy FAQ: the eight questions patients ask us most at NewDermaMed in Toronto, from whether a skin booster is a filler to how many sessions you may need and what side effects to expect.",
      uploaded: "2026-12-18T15:14:22-08:00",
      length: "PT1M36S",
      place: "faq",
    },
  ],
  "/injectables/radiesse": [
    {
      id: "cwxbwdLJQsE",
      title: "What Is Radiesse? Volume, Contour & Collagen Explained",
      tag: "Introduction",
      description: "What is Radiesse®, and how does it work? The NewDermaMed Scientific Department in Toronto explains this injectable biostimulator: volume, contour and collagen.",
      uploaded: "2026-12-19T07:16:38-08:00",
      length: "PT1M22S",
    },
    {
      id: "uoisRk4aDqg",
      title: "Radiesse Step by Step: Before, During & After",
      tag: "Step by step",
      description: "Your Radiesse® journey, step by step: your consultation, what happens during your session, aftercare, and how results develop. From the NewDermaMed Scientific Department in Toronto.",
      uploaded: "2026-12-19T07:16:57-08:00",
      length: "PT1M40S",
    },
    {
      id: "V8WPZa5Nmes",
      title: "Radiesse FAQ: 8 Questions Answered",
      tag: "FAQ",
      description: "Radiesse® FAQ: the eight questions patients ask us most at NewDermaMed in Toronto, from how it differs from other fillers to how long results may last and what side effects to expect.",
      uploaded: "2026-12-19T07:17:15-08:00",
      length: "PT1M36S",
      place: "faq",
    },
  ],
  "/injectables/botox": [
    {
      id: "o9-lJQjXHog",
      title: "What Is Botox Cosmetic?",
      tag: "Introduction",
      description: "What is Botox® Cosmetic? The NewDermaMed Scientific Department in Toronto explains what it is and who may or may not be a candidate.",
      uploaded: "2026-12-19T07:17:40-08:00",
      length: "PT1M35S",
    },
    {
      id: "dUQNw5cbczo",
      title: "Botox Cosmetic Step by Step: Your Visit",
      tag: "Step by step",
      description: "Your Botox® Cosmetic visit at NewDermaMed, step by step: consultation, assessment, the session itself and aftercare. From the NewDermaMed Scientific Department in Toronto.",
      uploaded: "2026-12-19T07:18:02-08:00",
      length: "PT1M41S",
    },
    {
      id: "DaWdwDdDQUg",
      title: "Botox Cosmetic FAQ: 8 Questions Answered",
      tag: "FAQ",
      description: "Botox® Cosmetic FAQ: the eight questions patients ask us most at NewDermaMed in Toronto.",
      uploaded: "2026-12-19T07:18:18-08:00",
      length: "PT1M49S",
      place: "faq",
    },
  ],
  "/laser/laser-hair-removal": [
    {
      id: "NnJoJstgeg8",
      title: "How Laser Hair Removal Works & Who It Suits",
      tag: "Introduction",
      description: "Laser hair removal in Toronto, explained by the NewDermaMed Scientific Department: how the laser works, who it may suit, and when it’s best to wait.",
      uploaded: "2026-12-18T15:14:09-08:00",
      length: "PT1M16S",
    },
    {
      id: "nv-DkWWj294",
      title: "Laser Hair Removal Step by Step: Before, During & After",
      tag: "Step by step",
      description: "Your laser hair removal journey, step by step: how to prepare, what happens during your session, and how to care for your skin afterwards. From the NewDermaMed Scientific Department in Toronto.",
      uploaded: "2026-12-18T15:14:04-08:00",
      length: "PT1M31S",
    },
    {
      id: "5vjRtqbmJ7M",
      title: "Laser Hair Removal FAQ: 8 Questions Answered",
      tag: "FAQ",
      description: "Laser hair removal FAQ: the eight questions patients ask us most at NewDermaMed in Toronto, from how many sessions you may need to whether it works on darker skin and how laser compares with IPL.",
      uploaded: "2026-12-18T15:13:59-08:00",
      length: "PT1M29S",
      place: "faq",
    },
  ],
  "/promotion": [
    {
      id: "E-wZd2DIAVo",
      title: "Boxing Day Sale 2026: Up to 70% Off Selected Packages",
      tag: "Boxing Day Sale",
      /* the first sentence only: the description's second sentence names a dollar amount, and no amount is typed on this site */
      description: "NewDermaMed's Boxing Day sale is on until December 31 at both Toronto clinics.",
      uploaded: "2026-12-25T15:10:23-08:00",
      length: "PT1M43S",
    },
  ],
};

/** The videos of the page at this address, in order; none for a page without a list. */
export const videosAt = (path: string): SiteVideo[] => PAGE_VIDEOS[path] ?? [];

/** The player's address: YouTube's no-cookie domain. */
export const videoEmbedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}`;

/** The video's cover, from YouTube's image server. */
export const videoCover = (id: string, size: "maxresdefault" | "sddefault" | "hqdefault" = "maxresdefault") => `https://i.ytimg.com/vi/${id}/${size}.jpg`;

/** "PT1M22S" as "1:22". */
export function videoTime(length: string): string {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(length);
  if (!m) return "";
  const [h, min, s] = [Number(m[1] ?? 0), Number(m[2] ?? 0), Number(m[3] ?? 0)];
  return h ? `${h}:${String(min).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${min}:${String(s).padStart(2, "0")}`;
}
