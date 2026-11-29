import { publish } from "@/lib/chat/hub";
import { answer, tooFast } from "@/lib/chat/http";
import { operatorOf } from "@/lib/chat/token";

/** POST /api/chat/operator/typing: an operator is writing in a chat. The visitor sees it for a few seconds. */
export async function POST(request: Request) {
  const operator = operatorOf(request);
  if (!operator) return answer({ ok: false }, 401);
  const body = (await request.json().catch(() => null)) as { chat?: unknown } | null;
  const chat = body?.chat;
  if (typeof chat !== "number" || !Number.isInteger(chat) || chat < 1) return answer({ ok: false }, 400);
  if (!tooFast(`to${operator}`, 60)) publish({ type: "typing", chat, from: "operator" });
  return answer({ ok: true });
}
