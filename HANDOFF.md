# NewDermaMed website: content sources and open publish blockers

The HTML prototype and its handoff notes were removed on 2027-01-01 (they are in git before that day). The site is `web/`.

## Appendix A. Content sources (NDM site, newdermamedlaserclinic.com)
- Prices: `/fees-financing/` (accordion `.accordion-item > .variable`).
- Promotions: `/promotion/`. Blog: `/blog/` (4 pages, 34 posts) and each post's page.
- About: `/about-us/` (team, clinics, parking, FAQ, gallery `wp-content/uploads/2025/09/About-us-gallery-01..10.png`).
- Botox: `/injectables/botox/` (header `wp-content/uploads/2025/09/2.jpg`, mobile `2.1.jpg`).
- Clinic and parking coordinates came from the Google Maps short links on the About page (their `!3d…!4d…` values).
- Figma file `spchZj0gZhW1XJHLaZanvS` (Frame 7, node 233:8730) holds the original homepage design.

## Appendix B. Publish blockers 1 to 20 (from the 2 November handoff)
1. **Raymond's written approval** is needed for every team name, photo, credential and review before anything goes live.
2. **Botox page:** the overview video is a placeholder (NDM's brand animation, which shows other brands' logos such as CoolSculpting and Juvederm); swap it for a Botox-neutral clinic video. Headings use "this treatment" instead of NDM's "Benefits of Botox" / "Why choose Botox?" (C.01.044). The before & after section shows NDM's Aptos photos as **samples only**. Real, consented Botox® photos are needed, and before/after next to a prescription drug name may not be allowed at all (C.01.044). Raymond must also confirm the "Up to 30% off" offer shown next to the name. The whole page needs his review.
3. **Article page:** text is NDM's with compliance edits; Raymond should review. The original author ("moe") is replaced by "the NewDermaMed team".
4. **NDM price list errors** copied as-is: Laser Acne Upper Back single $4,500 vs 3-pack $1,800; Photo-Rejuvenation Large 6-pack $2,844 = 3-pack price with "60% OFF"; BUY 1 GET 1 badges without an old price.
5. **Downtown address:** NDM says Suite 900 at 790 Bay Street, Google Maps says #1012. Confirm.
6. **Images and video are hotlinked** from newdermamedlaserclinic.com (and one hand image from a template). Move them into `assets/` before launch.
7. **Map tiles** come from Esri's free service. Check the provider's terms or set up a business account for production.
8. **Placeholders:** all forms (booking popup, contact, newsletter, procedure form) only show a thank-you; checkout is a placeholder; many menu links point to `#/…` pages that don't exist yet (Awards page content lives on about.html; Policies, procedure pages other than Botox, concern pages, etc. are still to build).
9. **Photo labels:** which interior photo belongs to which clinic are guesses; the clinic should confirm. Dr. Abbas Ashrafsadeh (listed on NDM's About page) is not included; no bio available.
10. **Home page:** the Aptos slide uses the NDM team photo (faces and NUVIOR / Aptos branding) and says NDM is an Aptos training centre; Raymond must approve the photo and confirm the training-centre wording. The filler picture shows a Juvederm® Volbella® syringe (brand visible).
11. **Home page, more:** the Aptos figure cross-fades to a body chart, but NUVIOR's own page says Visage Excellence is licensed in Canada for the midface only, so the body chart may need to go (Health Canada indications). The payment strip shows Klarna and Medicard as placeholders, confirm the real providers. The chat assistant is a prototype (keyword answers); a real assistant or live chat needs a backend and a privacy review. The TruSkin Age picture is a VISIA demo screenshot (patient name cropped out).
12. **Aptos page:** NDM's price list also sells nose, brow, neck and lower-face Aptos, which are outside the Canadian midface licence; only the mid face price is shown. The menu still says "Non-Surgical Facelift (Neck, Jawline, Eyebrow & Nose Lift)", Raymond should review. The chat persona (name + model photo) needs approval; it is labelled as a virtual assistant so patients are not misled.
13. **Why NewDermaMed photo** (SON_4821) shows champagne; Raymond should confirm it suits a medical page. NUVIOR images (product box, NAMICA sphere, marking photos) are hotlinked from nuvior.com.
14. **Home slide 2** now says "Number one Aptos training centre in Canada". A "number one" ranking is a comparative claim: Raymond must confirm it can be substantiated before launch, otherwise soften it. Slide 4 is now "Free skin analysis with VISIA® imaging".
15. **Takeaway photo** on the article page reuses a home page reviewer photo; swap for a separate stock image.
16. **New treatment and offer photos** (assets/treatments, assets/promotion) look AI-generated or stock; confirm licence/source before launch, and note the before & after source photos carry white eye masks.
17. **Campaign looks:** offers, dollar values, the gift card bonus window (January to March) and Boxing Week details are placeholders from the Nov 4 brief; Raymond must approve the lineup and offers. "VISIA" is kept out of campaign copy until legal answers the CPSO brand-name question. Prices are not shown in any campaign copy.
18. **Home slide 3** names Botox® in a headline. It sits beside "16+ years of experience" (about the clinic, not the drug) and the subhead has no benefit claim, but under C.01.044 and the CPSO brand-name question Raymond should confirm it. Slide 2 still says "#1", a comparative claim (see 14).
19. **Chat pop-up** uses the virtual assistant persona and photo (see 12) and plays a sound; confirm both are acceptable before launch.
20. **Black Friday preview page** uses a red sale-event look, which goes against the Nov 4 brief ("no red sale stamps", black + champagne) and NDM's "never discount-looking" brand rule. It is a mood preview only; it must not be published as is. Raymond decides the final Black Friday look.
