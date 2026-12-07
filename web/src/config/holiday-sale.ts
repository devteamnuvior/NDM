import { VIP2, type SaleWords } from "@/config/vip-sale-v2";

/*
 * The Holiday Sale page (/holiday-sale, user, 2026-12-07): the Black Friday page renamed and dressed for the holidays,
 * on the same layout (components/sale/vip-sale-v2.tsx) in the holiday colours (class "vhol" on <html>: red velvet,
 * gold and ivory, styles/page-holiday-sale.css and holiday-sale.css) with the ornaments, bows and wreath the user sent
 * (public/assets/holiday/). /black-friday sends visitors here.
 * No price, percentage or date is written here: prices and the best saving come from WooCommerce, {{day}} is the last
 * day of the campaign's last phase. Before publishing: Raymond's written approval, as for the VIP Sale and Black Friday.
 */

/** Where the visitor's list is kept in the browser (its own, so a list from an earlier sale page never carries over). */
export const HOLIDAY_LIST_KEY = "ndm-holiday-list";

export const HOLIDAY_SALE: SaleWords = {
  ...VIP2,
  page: {
    name: "Holiday Sale",
    heading: ["Holiday", "Sale"],
    nav: "Holiday Sale",
    navLabel: "Holiday Sale page",
    ended: "The Holiday Sale has ended",
    empty: "Your list is empty. Add a treatment from the Holiday price list to see your total and your saving.",
    total: "Your Holiday total",
    logo: "/assets/icons/logo-holiday.svg",
    event: "holiday_sale",
    barButton: "See all prices",
    fly: "hol",
    decor: "holiday",
  },
  title: "Holiday Sale 2026: Up to {{max}}% Off Treatment Packages | NewDermaMed Toronto",
  description: "The NewDermaMed Holiday Sale, until {{day}}: up to {{max}}% off selected treatment packages at our Uptown and Downtown Toronto clinics. New clients welcome.",
  bar: ["Holiday Sale until {{day}}", "New clients welcome", "Sale prices shown, no code needed"],
  hero: {
    ...VIP2.hero,
    button: "See all Holiday prices",
    link: "Not ready to buy? Book a free consultation and keep your Holiday price",
    card: "Top Holiday prices",
  },
  list: { ...VIP2.list, lead: "The Holiday", text: "Sale prices shown. No code needed. Until {{day}}." },
  name: "My list",
  next: {
    ...VIP2.next,
    keep: { tag: "Not ready to buy?", title: "Keep your Holiday price", text: "Book a free consultation before {{day}} and your Holiday price is held until that visit." },
  },
  faq: {
    ...VIP2.faq,
    items: [
      ["Is the Holiday Sale open to new clients?", "Yes. New clients are welcome and get the same Holiday prices."],
      ...VIP2.faq.items.slice(1, 3),
      ["Can I visit first and keep the price?", "Yes. Book a free consultation before {{day}} and your Holiday price is held until that visit."],
      ...VIP2.faq.items.slice(4),
    ],
  },
  final: { ...VIP2.final, tag: "Holiday Sale", lead: "The Holiday Sale ends" },
  chat: {
    ...VIP2.chat,
    hello: "Hi, welcome to NewDermaMed. Ask me about Holiday prices, the gift or booking.",
    replies: [
      ["Open to new clients?", "Yes. New clients are welcome and get the same Holiday prices."],
      VIP2.chat.replies[1],
      ["Can I visit first?", "Yes. Book a free consultation before {{day}} and your Holiday price is held until that visit."],
      VIP2.chat.replies[3],
    ],
  },
};
