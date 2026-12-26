import { listenToChat } from "@/lib/chat/hub";
import { answer, eventStream } from "@/lib/chat/http";
import { chatOfVisitor } from "@/lib/chat/token";

/** GET /api/chat/stream: the visitor's open connection. Every message of their chat arrives here at once. */

export function GET(request: Request) {
  const chat = chatOfVisitor(request);
  if (!chat) return answer({ ok: false }, 401);
  return eventStream(request, (send) => {
    send({ type: "hello" });
    return listenToChat(chat, send);
  });
}
