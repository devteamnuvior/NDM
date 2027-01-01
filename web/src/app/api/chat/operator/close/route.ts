import { publish } from "@/lib/chat/hub";
import { answer, operatorCors, preflight } from "@/lib/chat/http";
import { operatorOf } from "@/lib/chat/token";
import { answered } from "@/lib/chat/watch";
import { closeChat } from "@/lib/wordpress/chat";

/** POST /api/chat/operator/close: an operator ends a chat. The visitor's window is told at once. */

export const OPTIONS = preflight;

export async function POST(request: Request) {
  const cors = operatorCors(request);
  if (!operatorOf(request)) return answer({ ok: false }, 401, cors);
  const body: unknown = await request.json().catch(() => null);
  const chat = typeof body === "object" && body !== null ? (body as { chat?: unknown }).chat : null;
  if (typeof chat !== "number" || !Number.isInteger(chat) || chat < 1) return answer({ ok: false, reason: "invalid" }, 400, cors);
  try {
    await closeChat(chat);
  } catch {
    return answer({ ok: false, reason: "unreachable" }, 503, cors);
  }
  publish({ type: "closed", chat });
  answered(chat);
  return answer({ ok: true }, 200, cors);
}
