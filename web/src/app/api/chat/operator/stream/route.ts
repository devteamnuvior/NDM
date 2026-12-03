import { isAway, listenAsOperator, operatorsOnline } from "@/lib/chat/hub";
import { chatHours } from "@/lib/chat/availability";
import { answer, eventStream, operatorCors, preflight } from "@/lib/chat/http";
import { operatorOf } from "@/lib/chat/token";

/**
 * GET /api/chat/operator/stream: the open connection of a Live Chat screen (wp-admin). While at least one is
 * open, visitors are offered the chat; every new chat and message arrives here at once.
 */

export const OPTIONS = preflight;

export function GET(request: Request) {
  const cors = operatorCors(request);
  const operator = operatorOf(request);
  if (!operator) return answer({ ok: false }, 401, cors);
  return eventStream(
    request,
    (send) => {
      const stop = listenAsOperator(send, operator);
      send({ type: "hello", online: operatorsOnline(), away: isAway(operator), hours: chatHours() });
      return stop;
    },
    cors,
  );
}
