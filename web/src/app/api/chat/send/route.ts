import { publish, type ChatMessage } from "@/lib/chat/hub";
import { answer, readMessage, tooFast } from "@/lib/chat/http";
import { keepLater } from "@/lib/chat/keep";
import { chatOfVisitor } from "@/lib/chat/token";

/** POST /api/chat/send: a visitor's message. It reaches the operators at once and is kept in WordPress after. */

export async function POST(request: Request) {
  const chat = chatOfVisitor(request);
  if (!chat) return answer({ ok: false }, 401);
  if (tooFast(`v${chat}`)) return answer({ ok: false, reason: "busy" }, 429);
  const sent = readMessage(await request.json().catch(() => null));
  if (!sent) return answer({ ok: false, reason: "invalid" }, 400);
  const message: ChatMessage = { id: sent.id, from: "visitor", text: sent.text, at: Date.now() };
  publish({ type: "message", chat, message });
  keepLater(chat, message);
  return answer({ ok: true, at: message.at });
}
