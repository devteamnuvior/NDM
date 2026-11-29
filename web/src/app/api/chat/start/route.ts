import { FEATURES } from "@/config/features";
import { operatorsOnline, publish } from "@/lib/chat/hub";
import { answer, tooFast } from "@/lib/chat/http";
import { bookingOfStart, visitorToken } from "@/lib/chat/token";
import { watchUnanswered } from "@/lib/chat/watch";
import { startChat } from "@/lib/wordpress/chat";

/**
 * POST /api/chat/start: a visitor who sent the consultation form chose "Chat with us now". Opens the chat for
 * their own request (the pass they were given with it) and rings the operators, if one is online at this moment.
 */
export async function POST(request: Request) {
  const booking = bookingOfStart(request);
  if (!booking) return answer({ ok: false, reason: "invalid" }, 401);
  if (tooFast(`start ${booking}`, 6))
    return answer({ ok: false, reason: "busy" }, 429);
  if (!FEATURES.liveChat || operatorsOnline() < 1)
    return answer({ ok: false, reason: "offline" }, 409);
  try {
    const chat = await startChat(booking);
    const token = visitorToken(chat.id);
    if (!token) return answer({ ok: false, reason: "offline" }, 409);
    publish({ type: "chat", chat });
    watchUnanswered(chat.id);
    return answer({ ok: true, token });
  } catch {
    return answer({ ok: false, reason: "unreachable" }, 503);
  }
}
