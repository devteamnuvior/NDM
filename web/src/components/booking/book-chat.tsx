"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { BookOnline } from "@/components/booking/book-online";
import { withBase } from "@/lib/base-path";
import { keepOpenChat } from "@/lib/chat/open-chat";

/**
 * The live chat a visitor gets after sending the consultation form, while an operator is online
 * (user, 2026-11-29). One open connection (server-sent events read with fetch, so the pass stays in a
 * header) brings every reply the moment it is sent; a dropped connection is opened again by itself and the
 * chat is read back from the server, so nothing is missed. The pass is kept for this browser tab
 * (lib/chat/open-chat.ts), so a reload or another page of the site brings the visitor back to the chat. Operators answer from wp-admin > Live Chat.
 */

interface Message {
  id: string;
  from: "visitor" | "operator";
  text: string;
  at: number;
  /** Shown at once, before the server confirmed it. */
  state?: "sending" | "failed";
  /** "book": the clinic sent the button that opens its booking calendar. */
  action?: "book";
}

type Link = "connecting" | "live" | "offline";

const MAX = 1000;
const SLOW_MS = 90_000;
/* "is typing" stays this long after the last sign of it; this window says it is typing at most this often */
const TYPING_SHOWN_MS = 5000;
const TYPING_EVERY_MS = 3000;
const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `m${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
const clock = (at: number) =>
  new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function BookChat({
  token,
  first,
  visia,
  direct = false,
  thanksId,
  onGone,
}: {
  token: string;
  first: string;
  visia: boolean;
  /** Started from the site's chat button with only a first name: nobody has this visitor's phone or email. */
  direct?: boolean;
  thanksId?: string;
  /** The chat's pass no longer works (it is half a day old): the form shows itself again. */
  onGone?: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [link, setLink] = useState<Link>("connecting");
  const [ended, setEnded] = useState(false);
  const [text, setText] = useState("");
  /* the visitor's message nobody has answered for a while: says so once, with what happens next */
  const [slow, setSlow] = useState("");
  /* the clinic is writing: the time until which to say so (0 = not) */
  const [typingUntil, setTypingUntil] = useState(0);
  const [calendar, setCalendar] = useState(false);
  const toldTyping = useRef(0);
  const log = useRef<HTMLDivElement>(null);
  /* kept in a ref: the form hands a new function on every draw, and the connection must not restart for that */
  const gone = useRef(onGone);
  useEffect(() => {
    gone.current = onGone;
  }, [onGone]);
  const auth = useRef({ Authorization: `Bearer ${token}` });

  /* a message arrives once, whether from the open connection, the read-back or this window's own sending */
  const merge = useCallback((incoming: Message[]) => {
    setMessages((old) => {
      const byId = new Map(old.map((m) => [m.id, m]));
      for (const m of incoming) byId.set(m.id, { ...m, state: undefined });
      return [...byId.values()].sort((a, b) => a.at - b.at);
    });
  }, []);

  useEffect(() => {
    const stop = new AbortController();
    let wait = 800;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const readBack = async () => {
      try {
        const answer = await fetch(withBase("/api/chat/history"), {
          headers: auth.current,
          cache: "no-store",
          signal: stop.signal,
        });
        if (answer.status === 401) {
          keepOpenChat(null);
          gone.current?.();
          return;
        }
        const data = (await answer.json()) as {
          ok?: boolean;
          status?: string;
          messages?: Message[];
        };
        if (!data.ok) return;
        if (Array.isArray(data.messages)) merge(data.messages);
        if (data.status && data.status !== "open") setEnded(true);
      } catch {
        /* the open connection still brings what comes next */
      }
    };

    const connect = async () => {
      const again = () => {
        if (stop.signal.aborted) return;
        setLink("offline");
        timer = setTimeout(() => void connect(), wait);
        wait = Math.min(wait * 2, 8000);
      };
      try {
        const answer = await fetch(withBase("/api/chat/stream"), {
          headers: auth.current,
          cache: "no-store",
          signal: stop.signal,
        });
        if (!answer.ok || !answer.body) {
          again();
          return;
        }
        wait = 800;
        setLink("live");
        void readBack();
        const reader = answer.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split("\n\n");
          buffer = parts.pop() ?? "";
          for (const part of parts) {
            for (const line of part.split("\n")) {
              if (!line.startsWith("data: ")) continue;
              try {
                const event = JSON.parse(line.slice(6)) as {
                  type?: string;
                  from?: string;
                  message?: Message;
                };
                if (event.type === "message" && event.message) {
                  merge([event.message]);
                  if (event.message.from === "operator") setTypingUntil(0);
                } else if (event.type === "typing" && event.from === "operator")
                  setTypingUntil(Date.now() + TYPING_SHOWN_MS);
                else if (event.type === "closed") setEnded(true);
              } catch {
                /* not an event */
              }
            }
          }
        }
        again();
      } catch {
        again();
      }
    };

    void connect();
    /* a phone that comes back from sleep or another app: connect at once instead of waiting out the pause */
    const wake = () => {
      if (document.visibilityState === "visible") void readBack();
    };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      stop.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [merge]);

  /* an ended chat is not kept for this tab any more */
  useEffect(() => {
    if (ended) keepOpenChat(null);
  }, [ended]);

  /* No reply yet: 90 seconds after the visitor's latest message with no answer after it, say so. */
  const lastVisitor = messages.findLast((m) => m.from === "visitor");
  const lastOperator = messages.findLast((m) => m.from === "operator");
  const waitingFor =
    lastVisitor && !ended && (!lastOperator || lastOperator.at < lastVisitor.at)
      ? lastVisitor
      : null;
  const waitingId = waitingFor?.id ?? "";
  const waitingAt = waitingFor?.at ?? 0;
  useEffect(() => {
    if (!waitingId) return;
    const timer = setTimeout(
      () => setSlow(waitingId),
      Math.max(0, SLOW_MS - (Date.now() - waitingAt)),
    );
    return () => clearTimeout(timer);
  }, [waitingId, waitingAt]);
  const noReplyYet = slow !== "" && slow === waitingId;

  /* "is typing" goes by itself when nothing more is heard */
  useEffect(() => {
    if (!typingUntil) return;
    const timer = setTimeout(
      () => setTypingUntil(0),
      Math.max(0, typingUntil - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [typingUntil]);
  const typing = typingUntil > 0 && !ended;

  /* tells the clinic this visitor is writing, at most every few seconds; nothing is kept */
  const write = (value: string) => {
    setText(value);
    if (
      !value.trim() ||
      ended ||
      Date.now() - toldTyping.current < TYPING_EVERY_MS
    )
      return;
    toldTyping.current = Date.now();
    void fetch(withBase("/api/chat/typing"), {
      method: "POST",
      headers: auth.current,
    }).catch(() => undefined);
  };

  useEffect(() => {
    const box = log.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, ended, noReplyYet, typing]);

  const deliver = async (message: Message) => {
    const failed = () =>
      setMessages((old) =>
        old.map((m) =>
          m.id === message.id && m.state ? { ...m, state: "failed" } : m,
        ),
      );
    try {
      const answer = await fetch(withBase("/api/chat/send"), {
        method: "POST",
        headers: { ...auth.current, "Content-Type": "application/json" },
        body: JSON.stringify({ id: message.id, text: message.text }),
      });
      const data = (await answer.json().catch(() => null)) as {
        ok?: boolean;
        at?: number;
      } | null;
      if (answer.ok && data?.ok)
        setMessages((old) =>
          old.map((m) =>
            m.id === message.id
              ? { ...m, at: data.at ?? m.at, state: undefined }
              : m,
          ),
        );
      else failed();
    } catch {
      failed();
    }
  };
  const send = () => {
    const clean = text.trim().slice(0, MAX);
    if (!clean || ended) return;
    const message: Message = {
      id: newId(),
      from: "visitor",
      text: clean,
      at: Date.now(),
      state: "sending",
    };
    setMessages((old) => [...old, message]);
    setText("");
    void deliver(message);
  };
  const retry = (message: Message) => {
    setMessages((old) =>
      old.map((m) => (m.id === message.id ? { ...m, state: "sending" } : m)),
    );
    void deliver(message);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    send();
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="bchat flex min-w-0 flex-1 flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            id={thanksId}
            role="status"
            className="font-aeonik text-[clamp(20px,1.8vw,24px)] leading-[1.15] tracking-[-0.02em] text-ndm-ink"
          >
            {direct
              ? `Hi${first ? ` ${first}` : ""}.`
              : `Request sent${first ? `, ${first}` : ""}.`}
          </p>
          <p className="mt-1.5 font-inter text-[13.5px] leading-[1.5] text-ndm-muted">
            {ended
              ? "This chat has ended."
              : direct
                ? "We’re online now. Ask us anything."
                : "We’re online now. Chat here, or we’ll contact you within one business day."}
          </p>
        </div>
        {!ended && (
          <span className={`bchat-link ${link === "live" ? "is-live" : ""}`}>
            <i aria-hidden="true" />
            {link === "live"
              ? "Online"
              : link === "offline"
                ? "Reconnecting"
                : "Connecting"}
          </span>
        )}
      </div>

      <div
        ref={log}
        className="bchat-log"
        role="log"
        aria-live="polite"
        aria-label="Chat with NewDermaMed"
        tabIndex={0}
      >
        {messages.length === 0 && !ended && (
          <p className="bchat-empty">
            Write your question below
            {visia
              ? ", for example about your consultation or the VISIA® skin analysis"
              : ""}
            . Replies appear here.
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`bchat-row is-${m.from}`}>
            {m.from === "operator" && (
              <span className="bchat-who">NewDermaMed</span>
            )}
            <p className="bchat-bubble">{m.text}</p>
            {m.action === "book" && (
              <button
                type="button"
                className="bchat-book"
                onClick={() => setCalendar(true)}
              >
                Open the booking calendar
              </button>
            )}
            {m.state === "failed" ? (
              <button
                type="button"
                className="bchat-retry"
                onClick={() => retry(m)}
              >
                Not sent. Tap to try again
              </button>
            ) : (
              <time className="bchat-time">
                {m.state === "sending" ? "Sending" : clock(m.at)}
              </time>
            )}
          </div>
        ))}
        {typing && (
          <div className="bchat-row is-operator" aria-live="polite">
            <span className="bchat-who">NewDermaMed</span>
            <p className="bchat-bubble bchat-typing">
              <span className="sr-only">NewDermaMed is typing</span>
              <i aria-hidden="true" />
              <i aria-hidden="true" />
              <i aria-hidden="true" />
            </p>
          </div>
        )}
        {noReplyYet && !typing && (
          <p className="bchat-slow">
            {direct
              ? "No reply yet. You can keep waiting here, or book a free consultation and we’ll contact you."
              : "No reply yet. You can keep waiting here, or close this window: we’ll contact you within one business day."}
          </p>
        )}
        {ended && (
          <p className="bchat-empty">
            {direct
              ? "Thank you for chatting with us."
              : `Thank you for chatting with us. We’ll contact you within one business day to find a time for your consultation${visia ? " and VISIA® skin analysis" : ""}.`}
          </p>
        )}
      </div>

      {!ended && (
        <form onSubmit={submit} className="bchat-form">
          <textarea
            value={text}
            onChange={(e) => write(e.target.value)}
            onKeyDown={onKey}
            rows={1}
            maxLength={MAX}
            placeholder="Write a message"
            aria-label="Your message"
            className="bchat-input font-inter"
            enterKeyHint="send"
          />
          <button
            type="submit"
            className="bchat-send font-inter"
            disabled={!text.trim()}
          >
            Send
          </button>
        </form>
      )}
      <BookOnline open={calendar} onClose={() => setCalendar(false)} />
    </div>
  );
}
