/**
 * The chat a visitor has open, kept for this browser tab (sessionStorage) so a reload, another page of the site
 * or closing the pop-up does not end it for them (user, 2026-11-29). Only the chat's pass and the two words the
 * window shows are kept: never a message. It is removed when the chat ends or its pass no longer works.
 */

const KEY = "ndm-chat-open";
const CHANGED = "ndm-chat-open-changed";

export interface OpenChat {
  token: string;
  first: string;
  visia: boolean;
  /** Started from the site's chat button with only a first name: no consultation request stands behind it. */
  direct?: boolean;
}

export function readOpenChat(): OpenChat | null {
  try {
    const value = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as Partial<OpenChat> | null;
    return value && typeof value.token === "string" && value.token ? { token: value.token, first: typeof value.first === "string" ? value.first : "", visia: value.visia === true, direct: value.direct === true } : null;
  } catch {
    return null;
  }
}

export function keepOpenChat(chat: OpenChat | null): void {
  try {
    if (chat) window.sessionStorage.setItem(KEY, JSON.stringify(chat));
    else window.sessionStorage.removeItem(KEY);
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    /* no storage (private window): the chat lasts while its window is open */
  }
}

/** For useSyncExternalStore: tells a component when the kept chat appears or goes. */
export function onOpenChatChange(listener: () => void): () => void {
  window.addEventListener(CHANGED, listener);
  return () => window.removeEventListener(CHANGED, listener);
}

export const hasOpenChat = (): boolean => readOpenChat() !== null;

/** The site's chat button sends this window event to open the booking pop-up on the chat-only start. */
export const LIVE_CHAT_EVENT = "ndm-live-chat";
