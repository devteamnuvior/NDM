/**
 * The sale the site names outside the sale page itself: the tab at the bottom of every page, the badge on the
 * treatment pages' form and the Pricing page's banner and countdown. Since 2026-12-08 (user) it is the Holiday Sale
 * (/holiday-sale); until then these pieces said Black Friday. The dates match the last phase of the campaign in
 * WooCommerce: change `start` and `end` here when the campaign's dates change, the words are worked out from them.
 */
const END = "2026-12-24T23:59:00-05:00";
/** "Dec 24": the sale's last day in Toronto time. */
const LAST_DAY = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "America/Toronto" }).format(new Date(END));

export const BF_SALE = {
  name: "Holiday Sale",
  /* the countdowns and the tab's progress line count from the Holiday Sale's first day */
  start: "2026-12-08T00:00:00-05:00",
  end: END,
  when: `Until ${LAST_DAY}`,
  /** "Dec 24 at 11:59 pm" */
  ends: `${LAST_DAY} at 11:59 pm`,
  badge: "Up to 70% off",
};

/** The VIP Sale, the campaign's first phase (over since Nov 19; kept for the pieces that still read it). */
export const VIP_SALE = {
  start: "2026-11-14T00:00:00-05:00",
  end: "2026-11-19T23:59:59-05:00",
  when: "Nov 14 to Nov 19",
  badge: "Up to 70% off",
};
