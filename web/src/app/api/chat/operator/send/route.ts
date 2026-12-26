import { publish, type ChatMessage } from "@/lib/chat/hub";
import { answer, operatorCors, preflight, readMessage, tooFast } from "@/lib/chat/http";
import { keepLater } from "@/lib/chat/keep";
import { operatorOf } from "@/lib/chat/token";
import { answered } from "@/lib/chat/watch";

/**
 * POST /api/chat/operator/send: an operator's reply. It reaches the visitor at once and is kept in WordPress
 * after. With `action: "book"` it is the button that opens the clinic's booking calendar in the visitor's window
 * (its words are fixed here). The first operator to reply takes the chat: once WordPress has said who that is,
 * the other operators' pages are told.
 */

export const OPTIONS = preflight;

const BOOK_TEXT = "Here is our booking calendar. Choose your clinic, day and time.";
/* who has each chat, as last heard from WordPress, so the others are told once and not with every message */
const store = globalThis as typeof globalThis & { __ndmChatTaken?: Map<number, number> };
const taken = (store.__ndmChatTaken ??= new Map());

export async function POST(request: Request) {
  const cors = operatorCors(request);
  const operator = operatorOf(request);
  if (!operator) return answer({ ok: false }, 401, cors);
  if (tooFast(`o${operator}`, 120)) return answer({ ok: false, reason: "busy" }, 429, cors);
  const body: unknown = await request.json().catch(() => null);
  const fields = typeof body === "object" && body !== null ? (body as { chat?: unknown; action?: unknown; id?: unknown }) : {};
  const chat = fields.chat;
  const book = fields.action === "book";
  const sent = readMessage(book ? { id: fields.id, text: BOOK_TEXT } : body);
  if (!sent || typeof chat !== "number" || !Number.isInteger(chat) || chat < 1) return answer({ ok: false, reason: "invalid" }, 400, cors);
  const message: ChatMessage = { id: sent.id, from: "operator", text: sent.text, at: Date.now(), ...(book ? { action: "book" as const } : {}) };
  publish({ type: "message", chat, message });
  answered(chat);
  keepLater(chat, message, operator, ({ takenBy, takenName }) => {
    if (!takenBy || taken.get(chat) === takenBy) return;
    taken.set(chat, takenBy);
    if (taken.size > 5000) taken.clear();
    publish({ type: "taken", chat, by: takenBy, name: takenName });
  });
  return answer({ ok: true, at: message.at, text: message.text }, 200, cors);
}
