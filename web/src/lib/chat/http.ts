import "server-only";
import type { ChatEvent } from "@/lib/chat/hub";

/**
 * Shared pieces of the chat routes: the open connection that carries events to a window (server-sent events
 * read with fetch, so the pass stays in a header), the answers, the operator screen's cross-origin headers
 * and a small brake on sending.
 */

const NO_STORE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

/**
 * The Live Chat screen is a WordPress page. On the live site WordPress and this site share one address; where
 * they do not (local work: WordPress on its own port) the screen may call the operator routes from there.
 */
export function operatorCors(request: Request): Record<string, string> {
  const origin = request.headers.get("origin");
  if (!origin) return {};
  const allowed = [process.env.WORDPRESS_PUBLIC_URL, process.env.WORDPRESS_API_URL]
    .map((value) => {
      try {
        return value?.trim() ? new URL(value.trim()).origin : null;
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  if (!allowed.includes(origin)) return {};
  return { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", Vary: "Origin" };
}

export const answer = (body: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(body, { status, headers: { ...NO_STORE, ...headers } });

/** The answer to a browser's question whether it may call an operator route from WordPress's address. */
export const preflight = (request: Request) => new Response(null, { status: 204, headers: operatorCors(request) });

const PING_MS = 15_000;

/**
 * An open connection: `start` is given the function that sends an event and returns the function that stops
 * listening. A comment line every 15 seconds keeps proxies from closing a quiet connection, and the first
 * bytes go out at once so the window knows it is connected.
 */
export function eventStream(request: Request, start: (send: (event: ChatEvent | { type: "hello"; [key: string]: unknown }) => void) => () => void, headers: Record<string, string> = {}): Response {
  const encoder = new TextEncoder();
  let stop = () => {};
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true;
      const write = (text: string) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          close();
        }
      };
      const unlisten = start((event) => write(`data: ${JSON.stringify(event)}\n\n`));
      /* the ping also notices a browser that went away without the server being told */
      const ping = setInterval(() => (request.signal.aborted ? close() : write(": ping\n\n")), PING_MS);
      const close = () => {
        if (!open) return;
        open = false;
        clearInterval(ping);
        unlisten();
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      };
      stop = close;
      request.signal.addEventListener("abort", close, { once: true });
      /* a request cancelled before this point never fires the event: without this check its listener would stay,
         and an operator who left would still count as online */
      if (request.signal.aborted) close();
      /* padding first: some proxies hold a response back until it has a few hundred bytes */
      write(`: ${" ".repeat(2048)}\n\n`);
    },
    cancel() {
      stop();
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
      "X-Robots-Tag": "noindex",
      ...headers,
    },
  });
}

/* a brake on sending, per chat or operator, in memory */
const sent = new Map<string, number[]>();
export function tooFast(key: string, perMinute = 40): boolean {
  const now = Date.now();
  const times = (sent.get(key) ?? []).filter((t) => now - t < 60_000);
  times.push(now);
  sent.set(key, times);
  if (sent.size > 5000) sent.clear();
  return times.length > perMinute;
}

export const CHAT_TEXT_MAX = 1000;

/** A message as a window sent it: its own ID and its text, or null when either is not usable. */
export function readMessage(body: unknown): { id: string; text: string } | null {
  if (typeof body !== "object" || body === null) return null;
  const { id, text } = body as { id?: unknown; text?: unknown };
  if (typeof id !== "string" || !/^[A-Za-z0-9-]{8,40}$/.test(id)) return null;
  if (typeof text !== "string") return null;
  const clean = text.trim();
  return clean && clean.length <= CHAT_TEXT_MAX ? { id, text: clean } : null;
}
