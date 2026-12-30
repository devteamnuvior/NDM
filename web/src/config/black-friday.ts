/**
 * The sale the site names outside the sale page itself: the tab at the bottom of every page, the badge on the
 * treatment pages' form and the Pricing page's countdown. Since 2026-12-24 (user) it is Boxing Day (/boxing-day,
 * Dec 24 to 31), told around its free $512 gift; before it was the Holiday Sale (Dec 8 to 24) and Black Friday.
 * Boxing Day is not a campaign in WooCommerce: the dates here are the team plan's.
 */
const START = "2026-12-24T00:00:00-05:00";
const END = "2026-12-31T23:59:00-05:00";
const day = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "America/Toronto" }).format(new Date(iso));
/** "Dec 31": the sale's last day in Toronto time. */
const LAST_DAY = day(END);

export const BF_SALE = {
  name: "New Year",
  /** The greeting on the bottom tab and at the top of its panel; said once in each. */
  hello: "Happy New Year",
  /** The sale's own page (a key of config/routes.ts). */
  page: "boxingDay" as const,
  start: START,
  end: END,
  /** "Dec 24 to 31" */
  when: `${day(START)} to ${LAST_DAY.replace(/^\D+/, "")}`,
  /** "Dec 31 at 11:59 pm" */
  ends: `${LAST_DAY} at 11:59 pm`,
  /** What the tab and the form badge lead with: the gift (user, 2026-12-24). */
  badge: "$512 free gift",
  /** The sale's other line. */
  off: "Up to 70% off",
};

/** The VIP Sale, the campaign's first phase (over since Nov 19; kept for the pieces that still read it). */
export const VIP_SALE = {
  start: "2026-11-14T00:00:00-05:00",
  end: "2026-11-19T23:59:59-05:00",
  when: "Nov 14 to Nov 19",
  badge: "Up to 70% off",
};
