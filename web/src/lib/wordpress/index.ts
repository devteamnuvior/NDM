import "server-only";

/**
 * The WordPress data layer. Server Components (and route handlers) import from here; UI components
 * never fetch by themselves, they receive the data as props.
 *
 * Adding a content type: add its answer type to `@/types/wordpress`, then a module like `posts.ts`
 * (REST path, fields, cached readers built on `content.ts`), and export it below.
 */
export { getAboutPage } from "./about";
export { getProceduresHubPage } from "./procedures-hub";
export {
  accountRegister,
  accountSignIn,
  changeAccountPassword,
  getAccount,
  requestAccountReset,
  resetAccountPassword,
  saveAccountNotify,
  saveAccountProfile,
  type AccountData,
  type AccountNotify,
  type AccountOrder,
  type AccountProfileInput,
  type AccountWho,
} from "./account";
export { getVipSalePage } from "./vip-sale";
export { getAptosPage } from "./aptos";
export { getBeforeAfter } from "./before-after";
export { getBlogList, getBlogPost } from "./blog";
export { saveBookingRequest, type BookingRequestInput } from "./bookings";
export { saveContactMessage, type ContactMessageInput } from "./messages";
export { getConcern, getConcernList } from "./concerns";
export { isWordPressConfigured } from "./config";
export { settle, WordPressError, type Settled, type WordPressErrorKind } from "./errors";
export { getWordPressHealth } from "./health";
export { getHomePage } from "./home";
export { getPageBySlug, getPages, type PagesQuery, type WPPageSummary } from "./pages";
export { getPricingAdminTree, getPricingAdminUser, getPricingTree, savePricing, searchPricingProducts } from "./pricing";
export { getProcedure, getProcedureList } from "./procedures";
export { getAdminPromotions, getPromotions, savePromotions, uploadPromotionPhoto } from "./promotions";
export { getOrderPayment, getPaymentOptions, placeOrderRequest, type OrderPayment, type OrderRequestInput, type OrderSource, type PaymentOptions, type PlacedOrder } from "./orders";
export { getPostBySlug, getPosts, type PostsQuery, type WPPostSummary } from "./posts";
export { getSiteSettingsRaw } from "./site-settings";
export { getPopularSearchTerms, logSearchTerm } from "./search";
export { WP_TAGS } from "./tags";
