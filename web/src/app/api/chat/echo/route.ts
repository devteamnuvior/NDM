/**
 * GET /api/chat/echo: five lines, one a second. A check that the server in front of the site passes a
 * live connection on line by line instead of holding it back (`curl -N <site>/api/chat/echo`).
 */

export function GET() {
  const encoder = new TextEncoder();
  let n = 0;
  let timer: ReturnType<typeof setInterval> | undefined;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(`: ${" ".repeat(2048)}\n\n`));
      timer = setInterval(() => {
        n += 1;
        controller.enqueue(encoder.encode(`data: ${n} ${Date.now()}\n\n`));
        if (n >= 5) {
          clearInterval(timer);
          controller.close();
        }
      }, 1000);
    },
    cancel() {
      clearInterval(timer);
    },
  });
  return new Response(body, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-store, no-transform", "X-Accel-Buffering": "no", "X-Robots-Tag": "noindex" } });
}
