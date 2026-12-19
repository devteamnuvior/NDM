import { chatAvailable } from "@/lib/chat/availability";
import { publish } from "@/lib/chat/hub";
import { answer, tooFast } from "@/lib/chat/http";
import { fromThisSite, visitorToken } from "@/lib/chat/token";
import { watchUnanswered } from "@/lib/chat/watch";
import { startChat } from "@/lib/wordpress/chat";

/**
 * POST /api/chat/open: a visitor starts a chat from the site's chat button, without sending the consultation
 * form (user, 2026-11-29). Only a first name is asked. From this site's own pages only, a few per address, and
 * a hidden field that people leave empty: each one rings the operators.
 */
export async function POST(request: Request) {
  if (!fromThisSite(request)) return answer({ ok: false, reason: "invalid" }, 403);
  const body = (await request.json().catch(() => null)) as { first?: unknown; page?: unknown; company?: unknown } | null;
  if (!body || body.company) return answer({ ok: false, reason: "busy" }, 400);
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooFast(`open ${address}`, 4)) return answer({ ok: false, reason: "busy", message: "Too many chats in a short time. Please wait a minute and try again." }, 429);
  const first = typeof body.first === "string" ? body.first.trim() : "";
  if (!first || first.length > 40 || /[<>@\d]|https?:/i.test(first)) return answer({ ok: false, reason: "invalid", message: "Please enter your first name." }, 400);
  if (!chatAvailable()) return answer({ ok: false, reason: "offline" }, 409);
  const page = typeof body.page === "string" && /^\/[\w\-./]*$/.test(body.page) ? body.page.slice(0, 200) : "";
  try {
    const chat = await startChat(0, { name: first, page });
    const token = visitorToken(chat.id);
    if (!token) return answer({ ok: false, reason: "offline" }, 409);
    publish({ type: "chat", chat });
    watchUnanswered(chat.id);
    return answer({ ok: true, token });
  } catch {
    return answer({ ok: false, reason: "unreachable" }, 503);
  }
}
