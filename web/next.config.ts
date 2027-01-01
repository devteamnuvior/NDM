import type { NextConfig } from "next";

/**
 * The same switch as FEATURES.categoryGuides in src/config/features.ts: change both together. It is written
 * out here because this file must not import project files: the live server reads it without Next.js's own
 * compiler (its glibc is too old), where such an import stops the site from starting (2026-12-29).
 */
const CATEGORY_GUIDES: boolean = false;

/**
 * While the site is migrated section by section, pages that Next.js does not serve yet can be passed
 * through to the original static prototype. Set LEGACY_ORIGIN (for example http://localhost:5174, the
 * prototype served with `python3 -m http.server 5174` from the repository root) to turn this on.
 */
const legacyOrigin = process.env.LEGACY_ORIGIN?.replace(/\/+$/, "");

/**
 * The folder the site is served from, at build time: empty at a domain's root (the default),
 * "/react" when it shares https://newdermamedlaserclinic.com/react with WordPress. It becomes
 * NEXT_PUBLIC_BASE_PATH for `withBase` (src/lib/base-path.ts) on the server and in the browser.
 */
const basePath = (process.env.NEXT_BASE_PATH ?? "").trim().replace(/\/+$/, "");
if (basePath && !/^\/[a-z0-9-]+$/.test(basePath)) throw new Error(`NEXT_BASE_PATH must look like "/react", not "${basePath}"`);

/**
 * How many workers a build may start. Next.js counts the machine's CPUs, which inside the live server's
 * build container is all 32 of the host's although the container is capped at 8 CPUs and 4 GB: 31 workers
 * do not fit in that memory. scripts/deploy-live.sh sets NEXT_BUILD_CPUS=8; unset, Next.js decides.
 */
const buildCpus = Number(process.env.NEXT_BUILD_CPUS) || 0;

/**
 * Photos kept in WordPress's media library may go through the image optimizer (src/lib/optimized-image.ts):
 * only files under wp-content/uploads of the WordPress this site reads (WORDPRESS_PUBLIC_URL, WORDPRESS_API_URL).
 * A WordPress on this machine (local work) is a local address, which the optimizer refuses unless told otherwise.
 */
const wordpressUploads = [process.env.WORDPRESS_PUBLIC_URL, process.env.WORDPRESS_API_URL].flatMap((raw) => {
  try {
    const url = new URL((raw ?? "").trim());
    const folder = url.pathname.replace(/\/wp-json.*$/, "").replace(/\/+$/, "");
    return [{ protocol: url.protocol.replace(":", "") as "http" | "https", hostname: url.hostname, port: url.port, pathname: `${folder}/wp-content/uploads/**` }];
  } catch {
    return [];
  }
});
const wordpressIsLocal = wordpressUploads.some((p) => p.hostname === "localhost" || p.hostname === "127.0.0.1");

const SKIN = "/skin/aesthetic";
const DERM = "/skin/medical-dermatology";

/**
 * Addresses of the earlier WordPress site that had no page on this site and landed on "Page not found"
 * (report of 2026-12-03, docs/old-pages-redirect-report.md). Each answers 301 to the page that covers it
 * now; the older block of redirects is in the server's public_html/.htaccess ("Old WordPress addresses").
 * The first match wins, so a single address comes before the pattern that would catch it. Sources have
 * no trailing slash (Next.js removes it before it looks here).
 *
 * The list must stay in this file: on the live server `next start` cannot load a file this one imports
 * (the site went down on 2026-12-03 when the list was a file of its own under src/).
 */
const OLD_PAGES: [from: string, to: string][] = [
  /* about, team, contact */
  ["/about-us", "/about"],
  ["/about-us/blog", "/blog"],
  ["/about-us/our-team-2", "/about#team"],
  ["/team/:member", "/about#team"],
  ["/contact", "/about#contact"],
  ["/covid-19-safety-measures", "/about"],
  ["/covid-19-safety-measures/virtual-appointment", "/about#contact"],
  ["/frequently-asked-questions", "/about"],
  ["/privacy-policy", "/privacy"],

  /* before and after */
  ["/before-and-after-photos", "/before-after"],
  ["/gallery", "/before-after"],
  ["/before_after/:treatment", "/before-after"],

  /* prices, packages, offers */
  ["/fees-financing-2", "/pricing"],
  ["/full-midface-rejuvenation", "/pricing"],
  ["/midface-lift", "/pricing"],
  ["/lower-face-contour", "/pricing"],
  ["/refreshed-eye", "/pricing"],
  ["/botox-promotion", "/promotion"],
  ["/botox-specials", "/promotion"],
  ["/laser-skin-specials", "/promotion"],
  ["/lip-augmentation-specials", "/promotion"],
  ["/platelet-rich-plasma-promotion", "/promotion"],
  ["/promotions", "/promotion"],
  ["/promotional_offers/:offer", "/promotion"],
  ["/early-access-black-friday", "/promotion"],

  /* the old shop's account and cart pages */
  ["/my-account", "/account"],
  ["/my-profile", "/account"],
  ["/profile-balance", "/account"],
  ["/log-in", "/account"],
  ["/sign-up", "/account"],
  ["/reset-password", "/account"],
  ["/cart-2", "/cart"],
  ["/checkout-2", "/checkout"],
  ["/order-failed", "/cart"],

  /* treatments that moved or were renamed */
  ["/body/cellulite", "/body/cellulite-fat-reduction"],
  ["/hair/hair-rejuvenation", "/hair/laser-hair-rejuvenation"],
  ["/injectables/mesotherapy-and-skin-boosters", "/injectables/mesotherapy-skin-boosters"],
  ["/laser/laser-skin-tightening", "/body/skin-tightening"],
  ["/laser/laser-vein-removal", "/veins/spider-vein-removal"],
  ["/laser/vascular-treatments", "/veins/spider-vein-removal"],
  ["/laser/vein-removal-treatment", "/veins/spider-vein-removal"],
  ["/skin/aesthetic/exosome-therapy", `${SKIN}/exosome-skin-therapy`],
  ["/thread-lift/non-surgical-facelift", "/aptos-thread-lift"],
  ["/botox-dermal-fillers-clinic/age-spot-removal", `${DERM}/hyperpigmentation`],
  ["/botox-dermal-fillers-clinic/belkyra-kybella", "/injectables/double-chin/belkyra-kybella"],
  /* where the server's own older redirect sends the address above (a page that does not exist) */
  ["/injectables/belkyra-kybella-double-chin", "/injectables/double-chin/belkyra-kybella"],
  ["/skin-resurfacing-with-the-cutera-pearl-fractional", `${SKIN}/laser-skin-resurfacing`],
  ["/2014/01/16/skin-resurfacing-with-the-cutera-pearl-fractional", `${SKIN}/laser-skin-resurfacing`],

  /* the old "clinics" under /procedures */
  ["/procedures/acne-clinic/acne-scars", `${SKIN}/acne-scar`],
  ["/procedures/body-clinic/age-spots", `${DERM}/hyperpigmentation`],
  ["/procedures/body-clinic/cellulite", "/body/cellulite-fat-reduction"],
  ["/procedures/body-clinic/laser-skin-tightening", "/body/skin-tightening"],
  ["/procedures/body-clinic/vein-removal", "/veins/spider-vein-removal"],
  ["/procedures/botox-dermal-fillers-clinic", "/procedures#injectables"],
  ["/procedures/botox-dermal-fillers-clinic/thread-lift", "/aptos-thread-lift"],
  ["/procedures/botox-dermal-fillers-clinic/visia-complexion-analysis", `${SKIN}/visia-skin-analysis`],
  ["/procedures/face-clinic", "/procedures#skin"],
  ["/procedures/face-clinic/eye-circle-treatment", "/skin/dark-circles"],
  ["/procedures/face-clinic/latisse", "/pricing"],
  ["/procedures/hair-clinic", "/procedures#hair"],
  ["/procedures/hair-clinic/hair-loss", "/hair/hair-loss-treatments"],
  ["/procedures/vein-clinic", "/procedures#veins"],
  ["/procedures/vein-clinic/endovenous-laser-treatment", "/veins/endovenous-laser-evlt"],
  ["/procedures/vein-clinic/radiofrequency-ablation", "/veins/radiofrequency-ablation-rfa"],
  ["/procedures/vein-clinic/skin-laser-therapy", "/veins/spider-vein-removal"],
  ["/procedures/vein-clinic/varicose-vein", "/veins/varicose-vein-treatment"],
  /* cosmetic surgery is no longer offered: the treatments hub */
  ["/procedures/cosmetic-surgery-clinic", "/procedures"],
  ["/procedures/cosmetic-surgery-clinic/:page", "/procedures"],
  ["/procedures/dr-plant-cosmetic-surgery", "/procedures"],

  /* the old acne questions */
  ["/acne/:question", "/concerns/acne-breakouts"],
  ["/what-causes-acne", "/concerns/acne-breakouts"],
  ["/what-causes-acne/:question", "/concerns/acne-breakouts"],

  /* single questions of the old FAQ, each to the treatment it was about */
  ["/faq/:q(.*acnelan.*)", `${SKIN}/acnelan`],
  ["/faq/:q(.*laser-genesis.*)", `${SKIN}/laser-genesis`],
  ["/faq/:q(.*photorejuvenation.*)", `${SKIN}/photo-rejuvenation`],
  ["/faq/:q(.*microdermabrasion.*)", `${SKIN}/microdermabrasion`],
  ["/faq/:q(.*fractional-laser.*)", `${SKIN}/laser-skin-resurfacing`],
  ["/faq/:q(.*dermamelan.*)", `${SKIN}/dermamelan`],
  ["/faq/:q(.*age-element.*)", `${SKIN}/age-element-facial`],
  ["/faq/:q(.*stretch-marks.*)", "/body/stretch-marks"],
  ["/faq/will-my-hair-be-completely-gone-after-one-treatment", "/laser/laser-hair-removal"],
  ["/faq/will-spots-disappear-completely-and-forever", `${DERM}/hyperpigmentation`],
  ["/faq/:q*", "/procedures"],

  /* blog: dated addresses, and the category lists */
  ["/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug", "/blog/:slug"],
  ["/category/:name", "/blog"],

  /* the old shop: its categories, and one page per package of a treatment */
  ["/product-category/skincare", "https://shop.newdermamedlaserclinic.com/"],
  ["/product-category/:name", "/pricing"],
  ["/:treatment/:option(single-session|package-of-\\d+|\\d-syringes?)", "/pricing"],
];
const OLD_REDIRECTS = OLD_PAGES.map(([source, destination]) => ({ source, destination, statusCode: 301 as const }));

const nextConfig: NextConfig = {
  ...(buildCpus > 0 ? { experimental: { cpus: buildCpus } } : {}),
  /* a second build (for example the /react one) can go to its own folder, leaving .next as it is */
  distDir: process.env.NEXT_DIST_DIR?.trim() || ".next",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: {
    remotePatterns: wordpressUploads,
    qualities: [60, 75],
    ...(wordpressIsLocal ? { dangerouslyAllowLocalIP: true } : {}),
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  /* The site's own photos, icons and films (public/assets) were sent with "max-age=0": the browser asked for each
     of them again on every page. Their names carry no version, so they are kept for a day, and for a week after
     that the kept copy is shown while a fresh one is fetched: a replaced file reaches everyone within a day. */
  async headers() {
    return [{ source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }];
  },
  /* a migrated page keeps answering at its original address */
  async redirects() {
    return [
      { source: "/pricing.html", destination: "/pricing", permanent: false },
      /* the draft with the phone category view became the Pricing page itself (user, 2027-01-01) */
      { source: "/pricing-2", destination: "/pricing", permanent: false },
      { source: "/promotion.html", destination: "/promotion", permanent: false },
      { source: "/before-after.html", destination: "/before-after", permanent: false },
      { source: "/aptos-thread-lift.html", destination: "/aptos-thread-lift", permanent: false },
      /* the category guides (src/config/guides.ts), under the prototype's names too; none while they are switched off */
      ...(CATEGORY_GUIDES
        ? [
            ...["injectables", "skin", "body", "veins"].map((slug) => ({ source: `/${slug}.html`, destination: `/${slug}`, permanent: false })),
            { source: "/hair-loss.html", destination: "/hair", permanent: false },
            { source: "/hair-loss", destination: "/hair", permanent: true },
          ]
        : []),
      { source: "/botox.html", destination: "/injectables/botox", permanent: false },
      { source: "/about.html", destination: "/about", permanent: false },
      { source: "/blog.html", destination: "/blog", permanent: false },
      { source: "/black-friday-sale.html", destination: "/new-year-sale", permanent: false },
      { source: "/black-friday-sale", destination: "/new-year-sale", permanent: false },
      /* Black Friday hands over to the Holiday Sale (user, 2026-12-07): the same page, renamed and dressed for the holidays */
      { source: "/black-friday", destination: "/new-year-sale", permanent: false },
      /* the Holiday Sale ended on Dec 24 (user, 2026-12-24): its address opens Boxing Day */
      { source: "/holiday-sale", destination: "/new-year-sale", permanent: false },
      /* the VIP Sale hands over to Black Friday (user, 2026-11-19, before its last day ended) */
      { source: "/vip-sale.html", destination: "/new-year-sale", permanent: false },
      { source: "/vip-sale", destination: "/new-year-sale", permanent: false },
      /* the short address sent in text messages: it lands on the sale page tagged as coming from SMS,
         so an order placed after it is saved with that source */
      { source: "/black-friday/sms", destination: "/new-year-sale?utm_source=sms&utm_medium=sms&utm_campaign=black-friday-2026", permanent: false },
      /* the short address of the Boxing Day page, which opened with its video over the whole window (user, 2026-12-25) */
      { source: "/bd", destination: "/new-year-sale", permanent: false },
      /* Boxing Day ended on Dec 31 (user, 2027-01-01): its address, and every older sale address above, opens the New Year Sale */
      { source: "/boxing-day", destination: "/new-year-sale", permanent: false },
      { source: "/privacy.html", destination: "/privacy", permanent: false },
      { source: "/terms.html", destination: "/terms", permanent: false },
      { source: "/refunds.html", destination: "/refunds", permanent: false },
      { source: "/what-causes-rosacea-redness.html", destination: "/blog/what-causes-rosacea-redness", permanent: false },
      { source: "/wrinkles-fine-lines.html", destination: "/concerns/wrinkles-fine-lines", permanent: false },
      /* pages made from a WordPress post moved into their post type's folder (src/lib/post-paths.ts); a post
         added later is sent on by the page "/[slug]" itself */
      { source: "/botox", destination: "/injectables/botox", permanent: false },
      { source: "/wrinkles-fine-lines", destination: "/concerns/wrinkles-fine-lines", permanent: false },
      { source: "/what-causes-rosacea-redness", destination: "/blog/what-causes-rosacea-redness", permanent: false },
      { source: "/account.html", destination: "/account", permanent: false },
      { source: "/cart.html", destination: "/cart", permanent: false },
      { source: "/checkout.html", destination: "/checkout", permanent: false },
      { source: "/order-confirmed.html", destination: "/order-confirmed", permanent: false },
      /* addresses of the earlier WordPress site that had no page here (OLD_PAGES above) */
      ...OLD_REDIRECTS,
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      /* a file of the prototype ("/account.html", "/black-friday.html") is asked for before the
         route "/[slug]" (the Aptos page and the old addresses of post pages) gets to answer for every one-part address */
      afterFiles: legacyOrigin ? [{ source: "/:file([^/]+\\.[^/]+)", destination: `${legacyOrigin}/:file` }] : [],
      fallback: legacyOrigin ? [{ source: "/:path*", destination: `${legacyOrigin}/:path*` }] : [],
    };
  },
};

export default nextConfig;
