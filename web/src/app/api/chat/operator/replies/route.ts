import { answer } from "@/lib/chat/http";
import { operatorOf } from "@/lib/chat/token";
import { WordPressError } from "@/lib/wordpress";
import { readReplies, saveReplies } from "@/lib/wordpress/chat";

/** The operators' saved quick replies: GET reads the list, PUT saves the whole list. Kept in WordPress, one list for all operators. */
const failed = (error: unknown) => answer({ ok: false }, error instanceof WordPressError && error.status === 403 ? 401 : 503);

export async function GET(request: Request) {
  const operator = operatorOf(request);
  if (!operator) return answer({ ok: false }, 401);
  try {
    return answer({ ok: true, replies: await readReplies(operator) });
  } catch (error) {
    return failed(error);
  }
}

export async function PUT(request: Request) {
  const operator = operatorOf(request);
  if (!operator) return answer({ ok: false }, 401);
  const body = (await request.json().catch(() => null)) as { replies?: unknown } | null;
  const replies = Array.isArray(body?.replies) ? body.replies.filter((r): r is string => typeof r === "string").slice(0, 40) : null;
  if (!replies) return answer({ ok: false }, 400);
  try {
    return answer({ ok: true, replies: await saveReplies(operator, replies) });
  } catch (error) {
    return failed(error);
  }
}
