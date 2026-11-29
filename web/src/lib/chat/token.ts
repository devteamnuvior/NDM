import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Passes of the live chat, signed with the secret this server shares with WordPress (REVALIDATE_SECRET).
 *   start     "s.<request>.<expires>.<signature>" made here with a saved consultation request: it lets that visitor
 *                                                 open the chat for their own request, if they choose to chat.
 *   visitor   "v.<chat>.<expires>.<signature>"   made here when the chat opens; kept in the window's memory only.
 *   operator  "o.<user>.<expires>.<signature>"   made by WordPress for a signed-in user who may chat (chat.php).
 * They travel in the Authorization header, or for the /operator page in an httpOnly cookie, never in an address.
 */

const VISITOR_SECONDS = 12 * 60 * 60;

const secret = (): string | null => {
  const value = process.env.REVALIDATE_SECRET?.trim();
  return value && value.length >= 32 ? value : null;
};
const sign = (body: string, key: string) => createHmac("sha256", key).update(body).digest("hex");

/** True when chats can be signed at all. */
export const chatConfigured = (): boolean => secret() !== null;

/** The pass that lets the sender of a saved consultation request open its chat (for two hours). */
export function startToken(booking: number): string | null {
  const key = secret();
  if (!key) return null;
  const body = `s.${booking}.${Math.floor(Date.now() / 1000) + 2 * 60 * 60}`;
  return `${body}.${sign(body, key)}`;
}

export function visitorToken(chat: number): string | null {
  const key = secret();
  if (!key) return null;
  const body = `v.${chat}.${Math.floor(Date.now() / 1000) + VISITOR_SECONDS}`;
  return `${body}.${sign(body, key)}`;
}

/** The cookie of the operators' own page (/operator): an operator pass made here after a sign-in. httpOnly. */
export const OPERATOR_COOKIE = "ndm_operator";
export const OPERATOR_SECONDS = 7 * 24 * 60 * 60;

/** An operator pass for a WordPress user whose password WordPress just checked. */
export function operatorToken(user: number): string | null {
  const key = secret();
  if (!key) return null;
  const body = `o.${user}.${Math.floor(Date.now() / 1000) + OPERATOR_SECONDS}`;
  return `${body}.${sign(body, key)}`;
}

const cookieOf = (request: Request, name: string): string => {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return value.join("=");
  }
  return "";
};

/**
 * True when the request carries its pass in the cookie (the /operator page) and not in the header (wp-admin).
 * Such a request that changes something must come from this site's own page: see `fromThisSite`.
 */
export const byCookie = (request: Request): boolean => !(request.headers.get("authorization") ?? "").startsWith("Bearer ");

/** A request sent by a page of this site (the browser names the page's address in Origin). */
export function fromThisSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function read(kind: "v" | "o" | "s", request: Request): number | null {
  const key = secret();
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : kind === "o" ? cookieOf(request, OPERATOR_COOKIE) : "";
  const parts = token.split(".");
  if (!key || parts.length !== 4 || parts[0] !== kind || !/^\d{1,15}$/.test(parts[1]) || !/^\d{1,12}$/.test(parts[2]) || !/^[0-9a-f]{64}$/.test(parts[3])) return null;
  const given = Buffer.from(parts[3], "hex");
  const wanted = Buffer.from(sign(parts.slice(0, 3).join("."), key), "hex");
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  if (Number(parts[2]) < Date.now() / 1000) return null;
  const id = Number(parts[1]);
  return id > 0 ? id : null;
}

/** The consultation request a start pass names, or null. */
export const bookingOfStart = (request: Request): number | null => read("s", request);
/** The chat a visitor's pass opens, or null. */
export const chatOfVisitor = (request: Request): number | null => read("v", request);
/**
 * The WordPress user an operator's pass names, or null. The pass comes in the Authorization header (the
 * wp-admin screen) or in the /operator page's cookie; with the cookie, anything but a GET must come from this site.
 */
export function operatorOf(request: Request): number | null {
  if (byCookie(request) && request.method !== "GET" && !fromThisSite(request)) return null;
  return read("o", request);
}
