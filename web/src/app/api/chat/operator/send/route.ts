import { publish, type ChatMessage } from "@/lib/chat/hub";
import { answer, operatorCors, preflight, readMessage, tooFast } from "@/lib/chat/http";
import { keepLater } from "@/lib/chat/keep";
import { operatorOf } from "@/lib/chat/token";
import { answered } from "@/lib/chat/watch";

/** POST /api/chat/operator/send: an operator's reply. It reaches the visitor at once and is kept in WordPress after. */

export const OPTIONS = preflight;

export async function POST(request: Request) {
  const cors = operatorCors(request);
  const operator = operatorOf(request);
  if (!operator) return answer({ ok: false }, 401, cors);
  if (tooFast(`o${operator}`, 120)) return answer({ ok: false, reason: "busy" }, 429, cors);
  const body: unknown = await request.json().catch(() => null);
  const chat = typeof body === "object" && body !== null ? (body as { chat?: unknown }).chat : null;
  const sent = readMessage(body);
  if (!sent || typeof chat !== "number" || !Number.isInteger(chat) || chat < 1) return answer({ ok: false, reason: "invalid" }, 400, cors);
  const message: ChatMessage = { id: sent.id, from: "operator", text: sent.text, at: Date.now() };
  publish({ type: "message", chat, message });
  answered(chat);
  keepLater(chat, message, operator);
  return answer({ ok: true, at: message.at }, 200, cors);
}
