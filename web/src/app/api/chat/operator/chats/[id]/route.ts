import { answer } from "@/lib/chat/http";
import { operatorOf } from "@/lib/chat/token";
import { WordPressError } from "@/lib/wordpress";
import { operatorChat } from "@/lib/wordpress/chat";

/** GET /api/chat/operator/chats/<id>: one chat with its messages, for the operators' page. */
export async function GET(request: Request, { params }: RouteContext<"/api/chat/operator/chats/[id]">) {
  const operator = operatorOf(request);
  if (!operator) return answer({ ok: false }, 401);
  const chat = Number((await params).id);
  if (!Number.isInteger(chat) || chat < 1) return answer({ ok: false }, 400);
  try {
    return answer({ ok: true, ...(await operatorChat(operator, chat)) });
  } catch (error) {
    const status = error instanceof WordPressError ? error.status : 0;
    return answer({ ok: false }, status === 403 ? 401 : status === 404 ? 404 : 503);
  }
}
