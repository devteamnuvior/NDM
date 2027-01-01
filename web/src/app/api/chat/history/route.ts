import { answer } from "@/lib/chat/http";
import { chatOfVisitor } from "@/lib/chat/token";
import { readChat } from "@/lib/wordpress/chat";

/** GET /api/chat/history: the visitor's own chat as WordPress keeps it, read after every (re)connect. */

export async function GET(request: Request) {
  const chat = chatOfVisitor(request);
  if (!chat) return answer({ ok: false }, 401);
  try {
    return answer({ ok: true, ...(await readChat(chat)) });
  } catch {
    return answer({ ok: false }, 503);
  }
}
