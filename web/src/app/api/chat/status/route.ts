import { chatAvailable } from "@/lib/chat/availability";
import { answer } from "@/lib/chat/http";

/** GET /api/chat/status: whether the live chat is offered right now. The site's chat button asks before it shows "Chat with our team". */
export function GET() {
  return answer({ ok: true, online: chatAvailable() });
}
