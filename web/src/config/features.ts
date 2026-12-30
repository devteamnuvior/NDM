/**
 * Site features that can be switched off without deleting their code.
 *
 * offerPopup: the first-visit offer pop-up ("10% off", components/layout/offer-popup.tsx). Switched off on
 * the user's request (2026-11-13): it is not rendered on any page, so no timer, scroll depth, exit intent or
 * "?offer" preview can open it, and its code is left out of the browser bundle. Set to true to bring it back;
 * its component, styles and tests are kept as they were.
 *
 * liveChat: the live chat that opens after the consultation form was sent (user, 2026-11-29). It is offered
 * only while an operator has the Live Chat screen open in wp-admin; false switches it off for everyone.
 *
 * categoryGuides: the five category guides (/injectables, /skin, /body, /veins, /hair; config/guides.ts).
 * Off until Raymond's written approval of their copy is on file (user, 2026-12-29): their addresses have no
 * page, and no menu, breadcrumb, link, redirect or sitemap entry leads to them. Set to true to publish them,
 * together with CATEGORY_GUIDES in next.config.ts (their redirects).
 */
export const FEATURES = {
  offerPopup: false,
  liveChat: true,
  categoryGuides: false,
} as const;
