/**
 * The sale the site names outside the sale page itself: the tab at the bottom of every page, the badge on the
 * treatment pages' form, the Pricing page's sale card, the offers wheel's words and the look of the offer tags.
 * Since 2027-01-01 (user) it is the New Year sale, The January Edit (/new-year-sale): buy 1 get 1 free on selected packages and the
 * free $512 gift, from January 1. Before it: Boxing Day (Dec 24 to 31), the Holiday Sale (Dec 8 to 24), Black Friday.
 * It is not a campaign in WooCommerce: its prices and labels are WooCommerce's own (cms/campaigns/new-year-prices.php),
 * and the dates here are the team plan's.
 * THE PLAN GIVES NO LAST DAY ("from January 1, limited time"), so `end` is null: nothing counts down and nothing
 * switches itself off. When the clinic names the last day, write it here ("2027-01-31T23:59:00-05:00"): the tab, the
 * badge, the sale card and the gift tags then count down to it and go away after it.
 */
const START = "2027-01-01T00:00:00-05:00";
const END = null as string | null;
const day = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "America/Toronto" }).format(new Date(iso));
/** "Jan 31": the sale's last day in Toronto time; "" while there is none. */
const LAST_DAY = END ? day(END) : "";
/**
 * The sale's film (user, 2027-01-01): the team's "January Edit" explainer, 1:42, a light copy (1920 x 1080) kept with
 * its cover on our own server beside the procedure videos (`public_html/media/videos`, see config/videos.ts), so it
 * is not part of a build. It plays in the sale page's header and in the bottom tab's panel, and is asked for only
 * when it is played. A sale without a film: null (the header then shows the clinic photo alone, the panel its offer
 * card).
 */
const FILM = { src: "https://newdermamedlaserclinic.com/media/videos/new-year-sale.mp4", poster: "https://newdermamedlaserclinic.com/media/videos/new-year-sale.jpg" } as { src: string; poster: string } | null;

export const BF_SALE = {
  name: "The January Edit",
  /** The words on the handle at the foot of every page (components/black-friday/offer-words.tsx). */
  handle: { deal: "Buy 1 get 1", free: "free", gift: "+ additional $512 free gift", small: "included with selected January Edit packages" },
  /** The second line under the sale's title, in two parts (components/ui/begin-with-you.tsx). */
  line: ["2027", "Begin With You"],
  /** The sale's own page (a key of config/routes.ts). */
  page: "newYearSale" as const,
  start: START,
  end: END,
  /** "Jan 1 to 31"; without a last day, "From Jan 1, limited time". */
  when: END ? `${day(START)} to ${LAST_DAY.replace(/^\D+/, "")}` : `From ${day(START)}, limited time`,
  /** "Jan 31 at 11:59 pm"; "" while there is no last day. */
  ends: END ? `${LAST_DAY} at 11:59 pm` : "",
  /** What the form badge leads with: the gift (user, 2026-12-24). */
  badge: "$512 free gift",
  /** The sale's other line, and what it is on. */
  off: "Buy 1 get 1 free",
  offOn: "selected packages",
  /** The colours of the offer tags in every price table while the sale is on (components/pricing/sale-tags.tsx). */
  look: "newyear" as const,
  film: FILM,
};

/** The VIP Sale, the campaign's first phase (over since Nov 19; kept for the pieces that still read it). */
export const VIP_SALE = {
  start: "2026-11-14T00:00:00-05:00",
  end: "2026-11-19T23:59:59-05:00",
  when: "Nov 14 to Nov 19",
  badge: "Up to 70% off",
};
