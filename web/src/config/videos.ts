import { withBase } from "@/lib/base-path";

/**
 * The videos shown on the site's pages: one list per page address, in the order they show. A video plays from
 * YouTube (`id`) or from a file on our own server (`file`): a row has one of the two.
 * A procedure page shows its whole list in its About section: three videos, up to five (user, 2026-12-31).
 * To add a video, add a row to its page's list; the layout follows the list (components/ui/youtube-video.tsx,
 * components/treatment/proc-videos.tsx) and the structured data is written from it (lib/seo.ts `videoObjects`).
 *
 * Every value is the video's own on YouTube (read 2026-12-27): `title` without the channel's " | NewDermaMed"
 * ending, `description` its first paragraph, `uploaded` its upload date and `length` its running time.
 * Never guess a date: read it from the video's page. A video on our own server has no YouTube page: its
 * `uploaded` is the day its file was put on the server, and its `length` is read from the file.
 */
export interface SiteVideo {
  /** A YouTube video: its id (the `v=` part of its address). */
  id?: string;
  /**
   * A video on our own server: the file's name without its ending. `<name>.mp4` (H.264, so every browser plays
   * it) and its cover `<name>.jpg` are both in the folder `HOSTED_VIDEOS`.
   */
  file?: string;
  /** Its cover when it is not the one above: an address on this site, beginning with "/" (so may `file` be). */
  cover?: string;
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
    },
  ],
  /* The rows below play from our own server (user, 2026-12-27): these series are not on YouTube. */
  "/injectables/juvederm": [
    {
      file: "juvederm-1-discover",
      title: "What Is Juvéderm?",
      tag: "Introduction",
      description: "What Juvéderm hyaluronic acid fillers are, the areas they may suit, what a session is like and who they are not recommended for.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M19S",
    },
    {
      file: "juvederm-2-journey",
      title: "Juvéderm Step by Step: Before, During & After",
      tag: "Step by step",
      description: "A Juvéderm visit from start to finish: how to prepare, what happens on the day, care afterwards and planning touch-ups.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M29S",
    },
    {
      file: "juvederm-3-questions",
      title: "Juvéderm FAQ: Your Questions Answered",
      tag: "FAQ",
      description: "Common questions about Juvéderm fillers, answered by the NewDermaMed team.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M28S",
    },
  ],
  "/injectables/tear-trough-correction": [
    {
      file: "teartrough-1-discover",
      title: "What Is Tear Trough Correction?",
      tag: "Introduction",
      description: "What tear trough correction is, how it may help with under-eye hollows and who it may suit.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M18S",
    },
    {
      file: "teartrough-2-journey",
      title: "Tear Trough Correction Step by Step",
      tag: "Step by step",
      description: "A tear trough visit from start to finish: how to prepare, what happens on the day and care afterwards.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M24S",
    },
    {
      file: "teartrough-3-questions",
      title: "Tear Trough FAQ: Your Questions Answered",
      tag: "FAQ",
      description: "Common questions about tear trough correction, answered by the NewDermaMed team.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M24S",
    },
  ],
  "/injectables/soft-lift": [
    {
      file: "softlift-1-discover",
      title: "What Is a Soft Lift?",
      tag: "Introduction",
      description: "What a soft lift combines, how long a session takes, when results may show and who it is not recommended for.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M29S",
    },
    {
      file: "softlift-2-journey",
      title: "Soft Lift Step by Step: Before, During & After",
      tag: "Step by step",
      description: "A soft lift visit from start to finish: how to prepare, what happens on the day and care afterwards.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M26S",
    },
    {
      file: "softlift-3-questions",
      title: "Soft Lift FAQ: Your Questions Answered",
      tag: "FAQ",
      description: "Common questions about the soft lift, answered by the NewDermaMed team.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M26S",
    },
  ],
  "/injectables/dermal-fillers": [
    {
      file: "fillers-1-discover",
      title: "What Are Dermal Fillers?",
      tag: "Introduction",
      description: "What hyaluronic acid dermal fillers are, the areas they may suit, how long they may last and who they are not recommended for.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M59S",
    },
    {
      file: "fillers-2-journey",
      title: "Dermal Fillers Step by Step",
      tag: "Step by step",
      description: "A dermal filler visit from start to finish, beginning with a free consultation.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M55S",
    },
    {
      file: "fillers-3-questions",
      title: "Dermal Fillers FAQ: Your Questions Answered",
      tag: "FAQ",
      description: "Common questions about dermal fillers, answered by the NewDermaMed team.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M47S",
    },
  ],
  "/injectables/lip-augmentation": [
    {
      file: "lip-fillers-1-discover",
      title: "What Are Lip Fillers?",
      tag: "Introduction",
      description: "What lip fillers are, what they may do, how long they may last and why your health history is reviewed first.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M49S",
    },
    {
      file: "lip-fillers-2-journey",
      title: "Lip Fillers Step by Step",
      tag: "Step by step",
      description: "A lip filler visit from start to finish.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT2M1S",
    },
    {
      file: "lip-fillers-3-questions",
      title: "Lip Fillers FAQ: Your Questions Answered",
      tag: "FAQ",
      description: "Common questions about lip fillers, answered by the NewDermaMed team.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT2M2S",
    },
  ],
  "/injectables/double-chin": [
    {
      file: "doublechin-1-discover",
      title: "What Are Double Chin Injections?",
      tag: "Introduction",
      description: "How injections for fullness under the chin work, how many sessions most people need and who they are not recommended for.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M27S",
    },
    {
      file: "doublechin-2-journey",
      title: "Double Chin Injections Step by Step",
      tag: "Step by step",
      description: "A double chin treatment from start to finish: before your visit, on the day and the weeks after.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M47S",
    },
    {
      file: "doublechin-3-questions",
      title: "Double Chin FAQ: Your Questions Answered",
      tag: "FAQ",
      description: "Common questions about double chin injections, answered by the NewDermaMed team.",
      uploaded: "2026-12-27T15:00:00-05:00",
      length: "PT1M46S",
    },
  ],
};

/**
 * The video of the home page's "Our signature" section (user, 2027-01-01). `null`: no video yet, and the section shows
 * nothing in its place. To add one, write it here like the videos above (a YouTube `id`, or a `file` on our server).
 */
export const SIGNATURE_VIDEO: SiteVideo | null = null;

/** What stands in that place on a local copy only, so the box can be seen before there is a video. Never on the live site. */
const SIGNATURE_EXAMPLE: SiteVideo = {
  file: "/assets/home/v3/hero-960.mp4",
  cover: "/assets/aptos/nuv-face-glow.jpg",
  title: "Your Aptos video goes here",
  tag: "Local example",
  description: "Only your local copy shows this box. On the live site it appears once a video is set in config/videos.ts.",
  uploaded: "2027-01-01T00:00:00-05:00",
  length: "",
};
export const signatureVideo = (): SiteVideo | null => SIGNATURE_VIDEO ?? (process.env.NODE_ENV === "development" ? SIGNATURE_EXAMPLE : null);

/** The videos of the page at this address, in order; none for a page without a list. */
export const videosAt = (path: string): SiteVideo[] => PAGE_VIDEOS[path] ?? [];

/**
 * The folder of the videos kept on our own server, with its full address so a local copy of the site plays them
 * too. On the live server it is `public_html/media/videos`, served as plain files (not by Next.js).
 */
export const HOSTED_VIDEOS = "https://newdermamedlaserclinic.com/media/videos";

/** The address of a video kept on our own server; nothing for a YouTube video. */
export const videoFile = (v: SiteVideo) => (v.file?.startsWith("/") ? withBase(v.file) : v.file ? `${HOSTED_VIDEOS}/${v.file}.mp4` : undefined);

/** The picture shown before the video plays: YouTube's cover, or the cover beside the file on our server. */
export const videoPoster = (v: SiteVideo) => (v.cover ? withBase(v.cover) : v.file ? `${HOSTED_VIDEOS}/${v.file}.jpg` : videoCover(v.id ?? ""));

/** What tells one video of a list from another. */
export const videoKey = (v: SiteVideo) => v.id ?? v.file ?? v.title;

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
