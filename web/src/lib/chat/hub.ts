import "server-only";

/**
 * The live chat's switchboard (user, 2026-11-29): who is listening right now, in this server's memory.
 * A visitor's window listens to its own chat; every operator's Live Chat screen (wp-admin) listens to all
 * chats. A message is handed to the listeners the moment it arrives, before it is kept in WordPress, so
 * neither side waits for the database.
 *
 * It lives on `globalThis` so every route of this one Node process shares it. A restart (a deploy) empties
 * it: the windows connect again by themselves and read what they missed from WordPress.
 * Nothing here is written to a log or to disk.
 */

export interface ChatMessage {
  /** Made by the sender's window, so a message sent twice is shown and kept once. */
  id: string;
  from: "visitor" | "operator";
  text: string;
  /** Milliseconds since 1970, stamped by this server. */
  at: number;
  /** "book": the operator sent the button that opens the clinic's booking calendar. */
  action?: "book";
}

export interface ChatSummary {
  id: number;
  booking: number;
  name: string;
  concerns: string;
  page: string;
  status: string;
  created: number;
  lastAt: number;
  lastText: string;
  lastFrom: string;
  /** The operator who wrote the first reply (WordPress user ID and name); 0 and "" while nobody has. */
  takenBy?: number;
  takenName?: string;
}

export type ChatEvent =
  | { type: "message"; chat: number; message: ChatMessage }
  | { type: "chat"; chat: ChatSummary }
  | { type: "closed"; chat: number }
  /* someone is writing right now: shown for a few seconds, never kept */
  | { type: "typing"; chat: number; from: "visitor" | "operator" }
  /* an operator wrote the first reply: the others see who has the chat */
  | { type: "taken"; chat: number; by: number; name: string }
  | { type: "operators"; online: number };

type Listener = (event: ChatEvent) => void;

interface Hub {
  chats: Map<number, Set<Listener>>;
  operators: Set<Listener>;
}

const store = globalThis as typeof globalThis & { __ndmChatHub?: Hub };
const hub: Hub = (store.__ndmChatHub ??= { chats: new Map(), operators: new Set() });

const tell = (listeners: Iterable<Listener> | undefined, event: ChatEvent) => {
  for (const listener of listeners ?? []) {
    try {
      listener(event);
    } catch {
      /* a closed connection: its own clean-up removes it */
    }
  }
};

/** How many Live Chat screens are open right now. A chat is offered to a visitor only while this is above 0. */
export const operatorsOnline = (): number => hub.operators.size;

/** A visitor's window starts listening to its chat. Returns the function that stops it. */
export function listenToChat(chat: number, listener: Listener): () => void {
  const set = hub.chats.get(chat) ?? new Set<Listener>();
  hub.chats.set(chat, set);
  set.add(listener);
  return () => {
    set.delete(listener);
    if (!set.size) hub.chats.delete(chat);
  };
}

/** An operator's screen starts listening to every chat. Returns the function that stops it. */
export function listenAsOperator(listener: Listener): () => void {
  hub.operators.add(listener);
  tell(hub.operators, { type: "operators", online: hub.operators.size });
  return () => {
    hub.operators.delete(listener);
    tell(hub.operators, { type: "operators", online: hub.operators.size });
  };
}

/** Hands an event to the chat's visitor and to every operator. */
export function publish(event: Exclude<ChatEvent, { type: "operators" }>): void {
  if (event.type !== "chat") tell(hub.chats.get(event.chat), event);
  tell(hub.operators, event);
}
