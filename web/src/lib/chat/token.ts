import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Passes of the live chat, signed with the secret this server shares with WordPress (REVALIDATE_SECRET).
 *   visitor   "v.<chat>.<expires>.<signature>"   made here when the chat opens; kept in the window's memory only.
 *   operator  "o.<user>.<expires>.<signature>"   made by WordPress for a signed-in user who may chat (chat.php).
 * They travel in the Authorization header, never in an address.
 */

const VISITOR_SECONDS = 12 * 60 * 60;

const secret = (): string | null => {
  const value = process.env.REVALIDATE_SECRET?.trim();
  return value && value.length >= 32 ? value : null;
};
const sign = (body: string, key: string) => createHmac("sha256", key).update(body).digest("hex");

/** True when chats can be signed at all. */
export const chatConfigured = (): boolean => secret() !== null;

export function visitorToken(chat: number): string | null {
  const key = secret();
  if (!key) return null;
  const body = `v.${chat}.${Math.floor(Date.now() / 1000) + VISITOR_SECONDS}`;
  return `${body}.${sign(body, key)}`;
}

function read(kind: "v" | "o", request: Request): number | null {
  const key = secret();
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const parts = token.split(".");
  if (!key || parts.length !== 4 || parts[0] !== kind || !/^\d{1,15}$/.test(parts[1]) || !/^\d{1,12}$/.test(parts[2]) || !/^[0-9a-f]{64}$/.test(parts[3])) return null;
  const given = Buffer.from(parts[3], "hex");
  const wanted = Buffer.from(sign(parts.slice(0, 3).join("."), key), "hex");
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  if (Number(parts[2]) < Date.now() / 1000) return null;
  const id = Number(parts[1]);
  return id > 0 ? id : null;
}

/** The chat a visitor's pass opens, or null. */
export const chatOfVisitor = (request: Request): number | null => read("v", request);
/** The WordPress user an operator's pass names, or null. */
export const operatorOf = (request: Request): number | null => read("o", request);
