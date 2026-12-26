import { publish } from "@/lib/chat/hub";
import { answer, tooFast } from "@/lib/chat/http";
import { chatOfVisitor } from "@/lib/chat/token";

/** POST /api/chat/typing: the visitor is writing. The operators see it for a few seconds; nothing is kept. */
export function POST(request: Request) {
  const chat = chatOfVisitor(request);
  if (!chat) return answer({ ok: false }, 401);
  if (!tooFast(`tv${chat}`, 40)) publish({ type: "typing", chat, from: "visitor" });
  return answer({ ok: true });
}
