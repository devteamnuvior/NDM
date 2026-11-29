import { answer } from "@/lib/chat/http";
import { operatorOf } from "@/lib/chat/token";
import { WordPressError } from "@/lib/wordpress";
import { operatorChats } from "@/lib/wordpress/chat";

/** GET /api/chat/operator/chats: the chat list of the operators' page. WordPress checks the user may still chat. */
export async function GET(request: Request) {
  const operator = operatorOf(request);
  if (!operator) return answer({ ok: false }, 401);
  try {
    return answer({ ok: true, chats: await operatorChats(operator) });
  } catch (error) {
    return answer({ ok: false }, error instanceof WordPressError && error.status === 403 ? 401 : 503);
  }
}
