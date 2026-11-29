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
  /** Each open operator page, with the WordPress user it belongs to. */
  operators: Map<Listener, number>;
  /** Operators who switched themselves to "Away": their pages stay connected but do not count as available. */
  away: Set<number>;
}

const store = globalThis as typeof globalThis & { __ndmChatHub2?: Hub };
const hub: Hub = (store.__ndmChatHub2 ??= { chats: new Map(), operators: new Map(), away: new Set() });

const tell = (listeners: Iterable<Listener> | undefined, event: ChatEvent) => {
  for (const listener of listeners ?? []) {
    try {
      listener(event);
    } catch {
      /* a closed connection: its own clean-up removes it */
    }
  }
};

/** How many operator pages are open right now, away or not. */
export const operatorsConnected = (): number => hub.operators.size;

/**
 * How many open operator pages belong to an operator who is not away. A chat is offered to a visitor only
 * while this is above 0 (and, with the clinic-hours setting, while the clinic is open: lib/chat/availability.ts).
 */
export const operatorsOnline = (): number => {
  let count = 0;
  for (const user of hub.operators.values()) if (!hub.away.has(user)) count += 1;
  return count;
};

const tellCount = () => tell(hub.operators.keys(), { type: "operators", online: operatorsOnline() });

/** An operator switches between "Available" and "Away" (for all their open pages). */
export function setAway(user: number, away: boolean): void {
  if (away) hub.away.add(user);
  else hub.away.delete(user);
  tellCount();
}

export const isAway = (user: number): boolean => hub.away.has(user);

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

/** An operator's page starts listening to every chat. Returns the function that stops it. */
export function listenAsOperator(listener: Listener, user: number): () => void {
  hub.operators.set(listener, user);
  tellCount();
  return () => {
    hub.operators.delete(listener);
    tellCount();
  };
}

/** Hands an event to the chat's visitor and to every operator. */
export function publish(event: Exclude<ChatEvent, { type: "operators" }>): void {
  if (event.type !== "chat") tell(hub.chats.get(event.chat), event);
  tell(hub.operators.keys(), event);
}
