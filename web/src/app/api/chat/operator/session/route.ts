import { cookies } from "next/headers";
import { answer, tooFast } from "@/lib/chat/http";
import { fromThisSite, OPERATOR_COOKIE, OPERATOR_SECONDS, operatorOf, operatorToken } from "@/lib/chat/token";
import { operatorSignIn } from "@/lib/wordpress/chat";

/**
 * The sign-in of the operators' own page (/operator): GET says whether this browser is signed in, POST signs in
 * with a WordPress name and password (WordPress checks them and that the user may chat), DELETE signs out.
 * The pass is kept in an httpOnly cookie; the password is handed to WordPress and kept nowhere.
 */

const cookie = (maxAge: number) => ({ httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge });

export function GET(request: Request) {
  return answer({ ok: true, signedIn: operatorOf(request) !== null });
}

export async function POST(request: Request) {
  if (!fromThisSite(request)) return answer({ ok: false }, 403);
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooFast(`sign-in ${address}`, 8)) return answer({ ok: false, message: "Too many tries. Please wait a minute and try again." }, 429);
  const body = (await request.json().catch(() => null)) as { login?: unknown; password?: unknown } | null;
  const login = typeof body?.login === "string" ? body.login.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!login || !password || login.length > 120 || password.length > 300) return answer({ ok: false, message: "Enter your user name and password." }, 400);
  let user: { id: number; name: string } | null;
  try {
    user = await operatorSignIn(login, password);
  } catch {
    return answer({ ok: false, message: "Sign-in is not available right now. Please try again in a moment." }, 503);
  }
  const token = user ? operatorToken(user.id) : null;
  if (!user || !token) return answer({ ok: false, message: "The name or password is not right, or this account may not use the chat." }, 401);
  (await cookies()).set(OPERATOR_COOKIE, token, cookie(OPERATOR_SECONDS));
  return answer({ ok: true, name: user.name });
}

export async function DELETE(request: Request) {
  if (!fromThisSite(request)) return answer({ ok: false }, 403);
  (await cookies()).set(OPERATOR_COOKIE, "", cookie(0));
  return answer({ ok: true });
}
