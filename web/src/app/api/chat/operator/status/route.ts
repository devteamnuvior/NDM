import { chatHours, rememberChatHours } from "@/lib/chat/availability";
import { isAway, setAway } from "@/lib/chat/hub";
import { answer } from "@/lib/chat/http";
import { operatorOf } from "@/lib/chat/token";
import { saveChatSettings } from "@/lib/wordpress/chat";

/**
 * POST /api/chat/operator/status: an operator switches between "Available" and "Away" (`away`, kept in this
 * server's memory for all their open pages), or changes when the chat is offered (`hours`: "always" or
 * "clinic", one setting for all operators, kept in WordPress).
 */
export async function POST(request: Request) {
  const operator = operatorOf(request);
  if (!operator) return answer({ ok: false }, 401);
  const body = (await request.json().catch(() => null)) as { away?: unknown; hours?: unknown } | null;
  if (typeof body?.away === "boolean") setAway(operator, body.away);
  if (body?.hours === "always" || body?.hours === "clinic") {
    try {
      rememberChatHours((await saveChatSettings(operator, body.hours)).hours);
    } catch {
      return answer({ ok: false, away: isAway(operator), hours: chatHours() }, 503);
    }
  }
  return answer({ ok: true, away: isAway(operator), hours: chatHours() });
}
