import "server-only";
import { alertChat } from "@/lib/wordpress/chat";

/**
 * A minute after a chat opens, if no operator has written in it, WordPress emails the operators (user,
 * 2026-11-29): an operator whose page is open in another tab, or on a locked phone, does not hear the sound.
 * The timers live in this server's memory; a restart drops the ones that were running.
 */

const WAIT_MS = 60_000;
const store = globalThis as typeof globalThis & { __ndmChatWatch?: Map<number, ReturnType<typeof setTimeout>> };
const timers = (store.__ndmChatWatch ??= new Map());

/** Starts the minute for a chat that just opened. */
export function watchUnanswered(chat: number): void {
  if (timers.has(chat)) return;
  timers.set(
    chat,
    setTimeout(() => {
      timers.delete(chat);
      /* WordPress checks again that nobody replied and that the chat is still open; only the failure is logged */
      alertChat(chat).catch(() => console.error("[chat] the operators could not be alerted"));
    }, WAIT_MS),
  );
  if (timers.size > 2000) timers.clear();
}

/** An operator replied or the chat ended: no alert is needed. */
export function answered(chat: number): void {
  const timer = timers.get(chat);
  if (timer) clearTimeout(timer);
  timers.delete(chat);
}
