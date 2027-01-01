import "server-only";
import { wpFetch } from "./client";
import { WordPressError } from "./errors";
import type { ChatMessage, ChatSummary } from "@/lib/chat/hub";

/**
 * The live chat's storage in WordPress (mu-plugin includes/chat.php, routes ndm/v1/chat/*): where a chat is
 * opened and its messages are kept. Called with the secret the two servers share. Message text is never
 * put in an error or a log here.
 */

function key(path: string): Record<string, string> {
  const secret = process.env.REVALIDATE_SECRET?.trim();
  if (!secret || secret.length < 32) throw new WordPressError("config", "REVALIDATE_SECRET is not set: the chat cannot be kept.", { path });
  return { "X-NDM-Site-Key": secret };
}

/** Opens a chat for a consultation request that was just saved; WordPress reads the visitor's name and concerns from it. */
export async function startChat(booking: number, direct?: { name: string; page: string }): Promise<ChatSummary> {
  const path = "ndm/v1/chat/start";
  const { data } = await wpFetch<ChatSummary>(path, { body: direct ? { name: direct.name, page: direct.page } : { booking }, headers: key(path), timeoutMs: 6000 });
  if (typeof data?.id !== "number" || data.id < 1) throw new WordPressError("parse", "WordPress did not open the chat.", { path });
  return data;
}

/** Keeps one message. Safe to call twice with the same message. */
export async function keepChatMessage(chat: number, message: ChatMessage, operator = 0): Promise<{ takenBy: number; takenName: string }> {
  const path = "ndm/v1/chat/messages";
  const { data } = await wpFetch<{ kept?: boolean; takenBy?: number; takenName?: string }>(path, { body: { chat, id: message.id, from: message.from, operator, text: message.text, action: message.action, at: message.at }, headers: key(path), timeoutMs: 10_000 });
  return { takenBy: typeof data?.takenBy === "number" ? data.takenBy : 0, takenName: typeof data?.takenName === "string" ? data.takenName : "" };
}

/** A chat's state and messages, for a window that connects again. */
export async function readChat(chat: number): Promise<{ status: string; messages: ChatMessage[] }> {
  const path = `ndm/v1/chat/${chat}/messages`;
  const { data } = await wpFetch<{ status?: string; messages?: ChatMessage[] }>(path, { headers: key(path), timeoutMs: 8000 });
  return { status: typeof data?.status === "string" ? data.status : "open", messages: Array.isArray(data?.messages) ? data.messages : [] };
}

export async function closeChat(chat: number): Promise<void> {
  const path = `ndm/v1/chat/${chat}/close`;
  await wpFetch<{ closed?: boolean }>(path, { body: {}, headers: key(path), timeoutMs: 8000 });
}

/** The chat as an operator's screen lists it; `request` is the wp-admin link, empty outside wp-admin. */
export type OperatorChat = ChatSummary & { request?: string; phone?: string; email?: string; via?: string[] };

/**
 * The sign-in of the operators' page: WordPress checks the password and that the user may chat.
 * Null when it refuses (one answer for every reason). The password goes to WordPress only and is kept nowhere.
 */
export async function operatorSignIn(login: string, password: string): Promise<{ id: number; name: string } | null> {
  const path = "ndm/v1/chat/operator/sign-in";
  try {
    const { data } = await wpFetch<{ id?: number; name?: string }>(path, { body: { login, password }, headers: key(path), timeoutMs: 12_000 });
    return typeof data?.id === "number" && data.id > 0 ? { id: data.id, name: typeof data.name === "string" ? data.name : "" } : null;
  } catch (error) {
    if (error instanceof WordPressError && error.kind === "http" && error.status === 401) return null;
    throw error;
  }
}

/** Open chats and the latest ended ones. Throws an http 403 WordPressError when the user may no longer chat. */
export async function operatorChats(operator: number): Promise<{ chats: OperatorChat[]; me: { id: number; name: string } }> {
  const path = "ndm/v1/chat/operator/chats";
  const { data } = await wpFetch<{ chats?: OperatorChat[]; operator?: { id?: number; name?: string } }>(path, { query: { operator }, headers: key(path), timeoutMs: 8000 });
  return { chats: Array.isArray(data?.chats) ? data.chats : [], me: { id: operator, name: typeof data?.operator?.name === "string" ? data.operator.name : "" } };
}

export async function operatorChat(operator: number, chat: number): Promise<{ chat: OperatorChat; messages: ChatMessage[] }> {
  const path = `ndm/v1/chat/operator/chats/${chat}`;
  const { data } = await wpFetch<{ chat: OperatorChat; messages?: ChatMessage[] }>(path, { query: { operator }, headers: key(path), timeoutMs: 8000 });
  return { chat: { ...data.chat, request: "" }, messages: Array.isArray(data?.messages) ? data.messages : [] };
}

/** Asks WordPress to email the operators about a chat nobody has answered (it sends at most once per chat). */
export async function alertChat(chat: number): Promise<void> {
  const path = `ndm/v1/chat/${chat}/alert`;
  await wpFetch<{ sent?: boolean }>(path, { body: {}, headers: key(path), timeoutMs: 15_000 });
}

/** The operators' saved quick replies (one list for all of them). */
export async function readReplies(operator: number): Promise<string[]> {
  const path = "ndm/v1/chat/operator/replies";
  const { data } = await wpFetch<{ replies?: string[] }>(path, { query: { operator }, headers: key(path), timeoutMs: 8000 });
  return Array.isArray(data?.replies) ? data.replies : [];
}

/** Saves the whole list; WordPress answers the list as it kept it (trimmed, at most 30 of up to 500 characters). */
export async function saveReplies(operator: number, replies: string[]): Promise<string[]> {
  const path = "ndm/v1/chat/operator/replies";
  const { data } = await wpFetch<{ replies?: string[] }>(path, { body: { operator, replies }, headers: key(path), timeoutMs: 8000 });
  return Array.isArray(data?.replies) ? data.replies : [];
}

/** When the chat is offered: "always" (whenever an operator is available) or "clinic" (only in the clinic's hours). */
export async function readChatSettings(): Promise<{ hours: "always" | "clinic" }> {
  const path = "ndm/v1/chat/settings";
  const { data } = await wpFetch<{ hours?: string }>(path, { headers: key(path), timeoutMs: 6000 });
  return { hours: data?.hours === "clinic" ? "clinic" : "always" };
}

export async function saveChatSettings(operator: number, hours: "always" | "clinic"): Promise<{ hours: "always" | "clinic" }> {
  const path = "ndm/v1/chat/operator/settings";
  const { data } = await wpFetch<{ hours?: string }>(path, { body: { operator, hours }, headers: key(path), timeoutMs: 8000 });
  return { hours: data?.hours === "clinic" ? "clinic" : "always" };
}
