import "server-only";
import type { ChatMessage } from "@/lib/chat/hub";
import { keepChatMessage } from "@/lib/wordpress/chat";
import { WordPressError } from "@/lib/wordpress";

/**
 * Keeps a message in WordPress after it was already handed to the listeners, so nobody waits for the
 * database. One more try after a failure; then only the kind of failure is logged, never the text.
 */
export function keepLater(chat: number, message: ChatMessage, operator = 0, onKept?: (kept: { takenBy: number; takenName: string }) => void): void {
  const attempt = (left: number) => {
    keepChatMessage(chat, message, operator).then(onKept, (error: unknown) => {
      /* the chat has ended: nothing to keep */
      if (error instanceof WordPressError && error.status === 409) return;
      if (left > 0) setTimeout(() => attempt(left - 1), 1500);
      else console.error("[chat] a message could not be kept:", error instanceof WordPressError ? `${error.kind} ${error.status ?? ""}` : "unknown");
    });
  };
  attempt(1);
}
