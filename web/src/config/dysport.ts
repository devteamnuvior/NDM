import { BOTOX } from "@/config/botox";
import type { ProcedurePage } from "@/types/treatment";

/**
 * The Dysport page (user, 2027-01-01), in the Botox page's design. It lives here because WordPress has no Dysport post:
 * the day one is published there with the slug "dysport", WordPress's page takes its place.
 * Dysport is a prescription drug, so the copy only informs (Health Canada, C.01.044): what it is, how a visit goes, who
 * should not have it and what to watch for. No benefit, result or comparison claim, no before and after photos.
 * PUBLISH GATE: Raymond Valadkhani's written approval of this page. No price is written here ({{price}} is WooCommerce's).
 */
export const DYSPORT: ProcedurePage = {
  crumbs: ["Procedures", "Injectables", "Dysport®"],
  nav: [
    ["benefits", "The basics"],
    ["overview", "Your visit"],
    ["why-choose", "Safety"],
    ["prices", "Prices"],
    ["guide", "Good to know"],
    ["why", "Why NewDermaMed"],
    ["film", "The clinic"],
    ["visit", "Visit us"],
    ["faq", "FAQ"],
  ],
  title: ["Dysport®", "in Toronto"],
  sub: "A prescription injectable, given by our licensed medical team after an in-person medical assessment.",
  hero: { desktop: "/assets/home/hero/visia.jpg", mobile: "/assets/clinic/clinic-2.jpg", position: "62% 40%", alt: "A consultation with VISIA® skin analysis at NewDermaMed, Toronto" },
  where: BOTOX.where,
  facts: [
    ["Treatment type", "Prescription injectable"],
    ["Visit", "About 15 to 20 minutes"],
    ["First step", "Free consultation"],
  ],
  intro: {
    id: "benefits",
    tag: "The basics",
    lead: "What is Dysport®",
    strong: "and how is it given?",
    img: "/assets/hero/treatment-room.jpg",
    alt: "A consultation and treatment room at NewDermaMed, Toronto",
    position: "60% 50%",
    text: [
      "Dysport® is the brand name of abobotulinumtoxinA, a prescription medicine from the family called neuromodulators. In Canada it can be given only by, or on the order of, an authorized health professional.",
      "It is injected in small amounts into chosen muscles with a very fine needle. The medicine acts on the signal between nerve and muscle, and its action is temporary. Your provider explains what it is authorized for in Canada, and whether it is appropriate for you, at your assessment.",
      "Dysport® is measured in its own units. They cannot be exchanged one for one with the units of any other product.",
    ],
    chips: ["Prescription only", "In-person assessment", "Priced per unit"],
    note: "This page is general information and does not replace medical advice. Individual results may vary.",
    points: [],
  },
  film: { ...BOTOX.film, lead: "Dysport®" },
  overview: {
    tag: "Your visit",
    lead: "What happens",
    strong: "at a Dysport® visit?",
    dark: true,
    tabs: [
      {
        label: "Consultation",
        stat: ["Free", "consultation with VISIA® analysis"],
        text: ["A member of our licensed medical team reviews your health history, medicines, allergies and any earlier neuromodulator treatments, and looks at how your face moves. You can ask about other options too. If Dysport® is not appropriate for you, your provider tells you."],
      },
      {
        label: "Treatment",
        stat: ["15–20", "minutes, in most visits"],
        text: ["The skin is cleaned and the injection points may be marked. The medicine is then given as a few small injections. Many people describe a brief pinch at each one."],
      },
      {
        label: "Aftercare",
        stat: ["24", "hours to take it easy"],
        text: ["Stay upright for a few hours and do not rub or massage the area. Leave strenuous exercise, saunas and hot yoga until the next day. Your provider gives you written aftercare to take home."],
      },
      {
        label: "Follow-up",
        stat: ["1", "review visit, when needed"],
        text: ["The medicine's action develops over several days and is temporary. Your provider tells you when to come back for a review, and the shortest time to leave between treatments."],
      },
    ],
  },
  choose: {
    img: "/assets/botox/benefits.webp",
    alt: "A gloved provider giving an injection at NewDermaMed, Toronto",
    tag: "Safety",
    lead: "What to tell your provider",
    strong: "and what to watch for",
    cards: [
      ["Allergies", "Dysport® should not be used by people allergic to botulinum toxin, to cow’s milk protein or to any of its other ingredients."],
      ["Muscle and nerve conditions", "Tell us about myasthenia gravis, Lambert-Eaton syndrome, ALS or any other condition that affects your muscles or nerves."],
      ["Pregnancy and breastfeeding", "Tell us if you are pregnant, breastfeeding or planning a pregnancy."],
      ["Medicines and recent treatments", "List everything you take, including blood thinners, muscle relaxants, some antibiotics and supplements, and any botulinum toxin treatment in recent months."],
      ["Common side effects", "Redness, tenderness, swelling or bruising where the needle went in, and headache. Less often, a nearby muscle such as the eyelid may droop for a time."],
      ["When to get help right away", "Trouble swallowing, speaking or breathing, or spreading muscle weakness, can appear hours to weeks after any botulinum toxin injection. Call 911 or go to the nearest emergency department."],
    ],
  },
  reel: { ...BOTOX.reel, src: "", poster: "", tag: "Dysport®", text: "" },
  why: BOTOX.why,
  results: { ...BOTOX.results, lead: "", pics: [] },
  prices: {
    lead: "How much does Dysport®",
    strong: "cost in Toronto?",
    category: "Botox / Dysport",
    unitLabel: "Regular",
    groups: [{ name: "Dysport", title: "Dysport®", blurb: "A prescription product priced per unit, given only after an in-person medical assessment." }],
  },
  guide: {
    tag: "Good to know",
    lead: "Dysport® in Toronto:",
    strong: "units, cost and care",
    intro: "Short answers to what people ask before a first visit. Your provider confirms everything at your free consultation.",
    items: [
      { q: "How is Dysport® priced?", a: ["Dysport® is {{price}} per unit at NewDermaMed, before tax. The number of units is set at your assessment, and your total is confirmed before treatment."] },
      { q: "Is Dysport® the same as Botox®?", a: ["No. They are separate prescription medicines from different makers, in the same family. Dysport® contains abobotulinumtoxinA and Botox® Cosmetic contains onabotulinumtoxinA. Their units are measured on different scales, so the number of units or the price per unit of one cannot be compared directly with the other."] },
      { q: "Who gives Dysport® at NewDermaMed?", a: ["Our licensed medical team, and only after an in-person assessment of your health history and your goals."] },
      {
        q: "How do I prepare for my visit?",
        a: ["Your provider may give you instructions of your own. In general:"],
        list: ["Bring a list of your medicines, supplements and allergies", "Do not stop a prescribed medicine, such as a blood thinner, without asking the doctor who prescribed it", "Avoid alcohol the day before, as it can make bruising more likely", "Tell us about any infection or skin problem where you would be treated"],
      },
    ],
    updated: ["2027-01-01", "January 1, 2027"],
    related: BOTOX.guide.related.map((r) => (r.name === "Aptos Thread Lift" ? { name: "Botox®", img: "/assets/botox/hero.jpg", kind: "Injectable" } : r)),
  },
  faq: { ...BOTOX.faq, strong: "Dysport®", sub: "What to know before you book a consultation." },
  faqs: [
    ["What is Dysport®?", "Dysport® is the brand name of abobotulinumtoxinA, a prescription neuromodulator that is injected in small amounts into chosen muscles."],
    ["Do I need a prescription?", "Yes. It is a prescription medicine. Our licensed medical team assesses you in person before any treatment."],
    ["Who should not have Dysport®?", "People who are allergic to botulinum toxin, cow’s milk protein or any other ingredient, or who have an infection where it would be injected. Some muscle and nerve conditions, pregnancy and breastfeeding also matter. Your provider reviews this with you first."],
    ["What are the possible side effects?", "Redness, tenderness, swelling, bruising and headache may occur. Less often, a nearby muscle may droop for a time. Trouble swallowing, speaking or breathing is an emergency: call 911."],
    ["Is it permanent?", "No. The medicine’s action is temporary. Your provider tells you how long to leave between treatments."],
    ["How long does a visit take?", "Most visits take about 15 to 20 minutes, after your consultation."],
    ["Can I go back to work afterwards?", "Many people do so the same day. Leave strenuous exercise and heat until the next day."],
    ...BOTOX.faqs.filter(([q]) => /OHIP|payment plans|reschedule|Toronto clinics/.test(q)).map(([q, a]): [string, string] => [q.replace("Botox®", "Dysport®"), a]),
  ],
};
