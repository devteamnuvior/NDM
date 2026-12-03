/**
 * Addresses of the earlier WordPress site that had no page on this site and landed on "Page not found"
 * (report of 2026-12-03: every address of the old site the Internet Archive holds since 2025, tested
 * against the live site). Each one answers 301 to the page that covers it now. next.config.ts reads this
 * list; the older block of redirects lives in the server's public_html/.htaccess ("Old WordPress addresses").
 *
 * Order matters: the first match wins, so a single address comes before the pattern that would catch it.
 * Sources are written without the old site's trailing slash (Next.js removes it before it looks here).
 */

const SKIN = "/skin/aesthetic";
const DERM = "/skin/medical-dermatology";

/** One old address, one new page. */
const PAGES: [from: string, to: string][] = [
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

export const OLD_REDIRECTS = PAGES.map(([source, destination]) => ({ source, destination, statusCode: 301 as const }));
