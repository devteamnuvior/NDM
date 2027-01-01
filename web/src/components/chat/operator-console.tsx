"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { withBase } from "@/lib/base-path";

/**
 * The operators' live chat page (/operator; user, 2026-11-29): a sign-in with a WordPress name and password,
 * then the whole window: a night-coloured column with the chats and the conversation beside it; on a phone
 * one view at a time. The sign-in is an httpOnly cookie of this site; the list and history come from
 * WordPress through this site, new chats and messages arrive over one open connection, and every one of them
 * plays a sound (always on: the user had the sound switch removed). Operators work here only: wp-admin has no
 * chat screen. While this page is open, visitors are offered the chat.
 */

interface Chat {
  id: number;
  name: string;
  concerns: string;
  page: string;
  status: string;
  created: number;
  lastAt: number;
  lastText: string;
  lastFrom: string;
  /** The operator who wrote the first reply (0 while nobody has), and their name. */
  takenBy?: number;
  takenName?: string;
  /** How to reach the visitor if the chat drops: sent with one chat's history only. */
  phone?: string;
  email?: string;
  via?: string[];
}
interface Message {
  id: string;
  from: "visitor" | "operator";
  text: string;
  at: number;
  failed?: boolean;
  /** "book": the button that opens the clinic's booking calendar in the visitor's window. */
  action?: "book";
}
type Link = "connecting" | "live" | "offline";

const MAX = 1000;
/* the words of the booking calendar message, as the server writes them (api/chat/operator/send) */
const BOOK_TEXT =
  "Here is our booking calendar. Choose your clinic, day and time.";
const TYPING_SHOWN_MS = 5000;
const TYPING_EVERY_MS = 3000;
const REPLY_MAX = 500;
const NAME_KEY = "ndm-operator-name";
const AWAY_KEY = "ndm-operator-away";
const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `m${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
const clock = (at: number) =>
  new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const day = (at: number) => {
  const d = new Date(at);
  return d.toDateString() === new Date().toDateString()
    ? clock(at)
    : `${d.toLocaleDateString([], { month: "short", day: "numeric" })}, ${clock(at)}`;
};
const stored = (key: string): string => {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
};
const store = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* private window: the name is shown for this visit only */
  }
};

export function OperatorConsole() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [name, setName] = useState("");

  useEffect(() => {
    let live = true;
    fetch(withBase("/api/chat/operator/session"), { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { signedIn?: boolean }) => {
        if (!live) return;
        setSignedIn(d.signedIn === true);
        setName(stored(NAME_KEY));
      })
      .catch(() => live && setSignedIn(false));
    return () => {
      live = false;
    };
  }, []);

  const signOut = useCallback(() => {
    void fetch(withBase("/api/chat/operator/session"), {
      method: "DELETE",
    }).catch(() => undefined);
    setSignedIn(false);
  }, []);

  return (
    <main
      className={`opc font-inter ${signedIn ? "" : "is-door"}`}
      data-page="operator"
    >
      {signedIn === null ? (
        <p className="m-auto text-[14px] text-white/60">Loading…</p>
      ) : signedIn ? (
        <Desk name={name} onSignedOut={signOut} />
      ) : (
        <SignIn
          onDone={(n) => {
            store(NAME_KEY, n);
            setName(n);
            setSignedIn(true);
          }}
        />
      )}
    </main>
  );
}

function SignIn({ onDone }: { onDone: (name: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setErr("");
    try {
      const answer = await fetch(withBase("/api/chat/operator/session"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          login: data.get("login"),
          password: data.get("password"),
        }),
      });
      const result = (await answer.json().catch(() => null)) as {
        ok?: boolean;
        name?: string;
        message?: string;
      } | null;
      if (answer.ok && result?.ok) onDone(result.name ?? "");
      else setErr(result?.message || "Sign-in did not work. Please try again.");
    } catch {
      setErr("No connection. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  const field =
    "mt-1.5 h-12 w-full rounded-[14px] border border-ndm-ink/15 bg-white px-3.5 text-[16px] text-ndm-ink outline-hidden transition-shadow focus:border-ndm-deep focus:shadow-[0_0_0_4px_rgb(var(--site-mid-rgb)/.18)]";
  return (
    <form
      onSubmit={submit}
      className="opc-door m-auto w-full max-w-[420px] rounded-[28px] bg-white p-7 sm:p-9"
    >
      <p className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[.16em] text-ndm-deep uppercase">
        <i aria-hidden="true" className="size-1.5 rounded-full bg-ndm-amber" />
        NewDermaMed
      </p>
      <h1 className="font-aeonik mt-3 text-[34px] leading-[1.05] tracking-[-0.02em] text-ndm-ink">
        Live chat
        <br />
        <em className="text-ndm-deep">sign-in</em>
      </h1>
      <p className="mt-3 text-[14px] leading-[1.5] text-ndm-muted">
        For clinic staff. Sign in with your WordPress user name and password.
      </p>
      <label className="mt-6 block text-[13px] font-semibold text-ndm-ink">
        User name or email
        <input
          name="login"
          type="text"
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          className={field}
        />
      </label>
      <label className="mt-4 block text-[13px] font-semibold text-ndm-ink">
        Password
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={field}
        />
      </label>
      <p
        role="alert"
        className="mt-3 min-h-[20px] text-[13px] leading-[20px] text-[#B4351F]"
      >
        {err}
      </p>
      <button
        type="submit"
        disabled={busy}
        aria-busy={busy || undefined}
        className="bchat-send mt-1 w-full"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function Desk({
  name,
  onSignedOut,
}: {
  name: string;
  onSignedOut: () => void;
}) {
  const [chats, setChats] = useState<Record<number, Chat>>({});
  const [unread, setUnread] = useState<Record<number, number>>({});
  const [active, setActive] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [link, setLink] = useState<Link>("connecting");
  /* "Away": this page stays connected and still rings, but visitors are not offered the chat on this operator's
     account (remembered in this browser). `hours`: when the chat is offered, one setting for all operators. */
  const [away, setAway] = useState(() => stored(AWAY_KEY) === "yes");
  const awayRef = useRef(away);
  const [hours, setHours] = useState<"always" | "clinic">("always");
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  /* this operator's WordPress user, to tell "you" from a colleague */
  const [me, setMe] = useState(0);
  /* visitors who are writing right now: chat -> the time until which to say so */
  const [typing, setTyping] = useState<Record<number, number>>({});
  const toldTyping = useRef(0);
  /* the saved quick replies (one list for all operators) and their panel */
  const [replies, setReplies] = useState<string[]>([]);
  const [panel, setPanel] = useState(false);
  const [draft, setDraft] = useState("");
  /* browser notifications, for when this page is in another tab or behind another window: "default" until the
     operator answers the browser's question (asked from the "Turn on alerts" button) */
  const [alerts, setAlerts] = useState<string>(() =>
    typeof Notification === "undefined"
      ? "unsupported"
      : Notification.permission,
  );
  const log = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const activeRef = useRef(0);
  const knownRef = useRef<Record<number, Chat>>({});

  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  useEffect(() => {
    knownRef.current = chats;
  }, [chats]);

  /* browsers only let a page make sound after a tap or a key press on it: the first one switches the sound on */
  useEffect(() => {
    const wake = () => {
      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!audio.current && Ctx) audio.current = new Ctx();
      void audio.current?.resume().catch(() => undefined);
    };
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", wake);
    return () => {
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
    };
  }, []);
  /* the sound of a new chat or a visitor's message: two short tones, and a buzz on a phone */
  /* tells the operator through the browser when this page is not the one in front; never shows what was written */
  const notify = useCallback((title: string, tag: string) => {
    if (
      typeof Notification === "undefined" ||
      Notification.permission !== "granted" ||
      document.visibilityState === "visible"
    )
      return;
    try {
      const shown = new Notification(title, {
        body: "Open the live chat to reply.",
        tag,
      });
      shown.onclick = () => {
        window.focus();
        shown.close();
      };
    } catch {
      /* some phones only allow notifications from an installed app */
    }
  }, []);
  const ring = useCallback(() => {
    const ctx = audio.current;
    if (ctx && ctx.state === "running") {
      [880, 1175].forEach((frequency, i) => {
        const tone = ctx.createOscillator();
        const gain = ctx.createGain();
        const at = ctx.currentTime + i * 0.16;
        tone.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.22, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);
        tone.connect(gain);
        gain.connect(ctx.destination);
        tone.start(at);
        tone.stop(at + 0.16);
      });
    }
    if ("vibrate" in navigator) navigator.vibrate?.(120);
  }, []);

  const loadList = useCallback(async (): Promise<void> => {
    try {
      const answer = await fetch(withBase("/api/chat/operator/chats"), {
        cache: "no-store",
      });
      if (answer.status === 401) {
        onSignedOut();
        return;
      }
      const data = (await answer.json()) as {
        ok?: boolean;
        chats?: Chat[];
        me?: { id?: number };
      };
      if (data.ok && Array.isArray(data.chats))
        setChats(Object.fromEntries(data.chats.map((c) => [c.id, c])));
      if (data.ok && typeof data.me?.id === "number") setMe(data.me.id);
    } catch {
      /* the open connection still brings what comes next */
    }
  }, [onSignedOut]);

  /* the open connection: every new chat and message arrives here; it connects again by itself */
  useEffect(() => {
    const stop = new AbortController();
    let wait = 800;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const on = (event: {
      type?: string;
      chat?: Chat | number;
      message?: Message;
      from?: string;
      by?: number;
      name?: string;
      hours?: string;
    }) => {
      if (
        event.type === "hello" &&
        (event.hours === "always" || event.hours === "clinic")
      )
        setHours(event.hours);
      if (event.type === "chat" && typeof event.chat === "object") {
        const chat = event.chat;
        setChats((old) => ({ ...old, [chat.id]: chat }));
        setUnread((old) => ({ ...old, [chat.id]: (old[chat.id] ?? 0) + 1 }));
        ring();
        notify(`New chat: ${chat.name || "a visitor"}`, `chat-${chat.id}`);
      } else if (
        event.type === "message" &&
        typeof event.chat === "number" &&
        event.message
      ) {
        const id = event.chat;
        const message = event.message;
        if (!knownRef.current[id]) void loadList();
        setChats((old) =>
          old[id]
            ? {
                ...old,
                [id]: {
                  ...old[id],
                  lastAt: message.at,
                  lastText: message.text,
                  lastFrom: message.from,
                },
              }
            : old,
        );
        if (id === activeRef.current)
          setMessages((old) =>
            old.some((m) => m.id === message.id)
              ? old.map((m) => (m.id === message.id ? { ...message } : m))
              : [...old, message],
          );
        if (message.from === "visitor") {
          setTyping((old) => (old[id] ? { ...old, [id]: 0 } : old));
          if (
            id !== activeRef.current ||
            document.visibilityState !== "visible"
          )
            setUnread((old) => ({ ...old, [id]: (old[id] ?? 0) + 1 }));
          ring();
          notify(
            `New message from ${knownRef.current[id]?.name || "a visitor"}`,
            `chat-${id}`,
          );
        }
      } else if (
        event.type === "typing" &&
        typeof event.chat === "number" &&
        event.from === "visitor"
      ) {
        const id = event.chat;
        setTyping((old) => ({ ...old, [id]: Date.now() + TYPING_SHOWN_MS }));
      } else if (
        event.type === "taken" &&
        typeof event.chat === "number" &&
        typeof event.by === "number"
      ) {
        const id = event.chat;
        const by = event.by;
        const name = event.name ?? "";
        setChats((old) =>
          old[id]
            ? { ...old, [id]: { ...old[id], takenBy: by, takenName: name } }
            : old,
        );
      } else if (event.type === "closed" && typeof event.chat === "number") {
        const id = event.chat;
        setChats((old) =>
          old[id] ? { ...old, [id]: { ...old[id], status: "closed" } } : old,
        );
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
        const answer = await fetch(withBase("/api/chat/operator/stream"), {
          cache: "no-store",
          signal: stop.signal,
        });
        if (answer.status === 401) {
          onSignedOut();
          return;
        }
        if (!answer.ok || !answer.body) {
          again();
          return;
        }
        wait = 800;
        setLink("live");
        void loadList();
        /* a server that restarted has forgotten who is away: say it again */
        if (awayRef.current)
          void fetch(withBase("/api/chat/operator/status"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ away: true }),
          }).catch(() => undefined);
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
                on(JSON.parse(line.slice(6)) as Parameters<typeof on>[0]);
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
    return () => {
      stop.abort();
      clearTimeout(timer);
    };
  }, [loadList, onSignedOut, ring, notify]);

  /* "is typing" goes by itself: a look every second while anyone is marked as writing */
  const someoneTyping = Object.values(typing).some((until) => until > 0);
  useEffect(() => {
    if (!someoneTyping) return;
    const timer = setInterval(() => {
      const now = Date.now();
      setTyping((old) =>
        Object.values(old).some((until) => until > 0 && until <= now)
          ? Object.fromEntries(
              Object.entries(old).filter(([, until]) => until > now),
            )
          : old,
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [someoneTyping]);

  const changeStatus = async (change: {
    away?: boolean;
    hours?: "always" | "clinic";
  }) => {
    if (typeof change.away === "boolean") {
      setAway(change.away);
      awayRef.current = change.away;
      store(AWAY_KEY, change.away ? "yes" : "no");
    }
    if (change.hours) setHours(change.hours);
    try {
      const answer = await fetch(withBase("/api/chat/operator/status"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(change),
      });
      const data = (await answer.json().catch(() => null)) as {
        ok?: boolean;
        hours?: "always" | "clinic";
      } | null;
      if (answer.status === 401) onSignedOut();
      else if (data?.hours) setHours(data.hours);
    } catch {
      /* said again when the page connects next */
    }
  };

  /* the saved quick replies, read once */
  useEffect(() => {
    let live = true;
    fetch(withBase("/api/chat/operator/replies"), { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { ok?: boolean; replies?: string[] }) => {
        if (live && d.ok && Array.isArray(d.replies)) setReplies(d.replies);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  const saveReplies = async (next: string[]) => {
    setReplies(next);
    try {
      const answer = await fetch(withBase("/api/chat/operator/replies"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replies: next }),
      });
      const data = (await answer.json().catch(() => null)) as {
        ok?: boolean;
        replies?: string[];
      } | null;
      if (answer.status === 401) onSignedOut();
      else if (data?.ok && Array.isArray(data.replies))
        setReplies(data.replies);
      else setNote("The quick replies could not be saved. Try again.");
    } catch {
      setNote("The quick replies could not be saved. Try again.");
    }
  };

  /* the number of chats waiting, in the tab's title */
  const waiting = Object.values(unread).filter((n) => n > 0).length;
  useEffect(() => {
    document.title = `${waiting ? `(${waiting}) ` : ""}Live chat, NewDermaMed`;
  }, [waiting]);

  useEffect(() => {
    const box = log.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, active, typing]);

  const open = async (id: number) => {
    setActive(id);
    setNote("");
    setMessages([]);
    setUnread((old) => ({ ...old, [id]: 0 }));
    try {
      const answer = await fetch(withBase(`/api/chat/operator/chats/${id}`), {
        cache: "no-store",
      });
      if (answer.status === 401) {
        onSignedOut();
        return;
      }
      const data = (await answer.json()) as {
        ok?: boolean;
        chat?: Chat;
        messages?: Message[];
      };
      if (!data.ok || !data.chat || activeRef.current !== id) return;
      const chat = data.chat;
      setChats((old) => ({ ...old, [id]: chat }));
      setMessages((old) => {
        const byId = new Map(
          [...(data.messages ?? []), ...old].map((m) => [m.id, m]),
        );
        return [...byId.values()].sort((a, b) => a.at - b.at);
      });
    } catch {
      setNote("The conversation could not be loaded. Check the connection.");
    }
  };

  const chat = active ? chats[active] : undefined;
  const deliver = async (message: Message) => {
    if (!chat || chat.status !== "open") return;
    setMessages((old) => [...old, message]);
    const failed = () =>
      setMessages((old) =>
        old.map((m) => (m.id === message.id ? { ...m, failed: true } : m)),
      );
    try {
      const answer = await fetch(withBase("/api/chat/operator/send"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat: chat.id,
          id: message.id,
          ...(message.action
            ? { action: message.action }
            : { text: message.text }),
        }),
      });
      if (answer.status === 401) onSignedOut();
      else if (!answer.ok) failed();
    } catch {
      failed();
    }
  };
  const send = async () => {
    const clean = text.trim().slice(0, MAX);
    if (!clean) return;
    setText("");
    await deliver({
      id: newId(),
      from: "operator",
      text: clean,
      at: Date.now(),
    });
  };
  /* the button that opens the clinic's booking calendar in the visitor's window */
  const sendBooking = () =>
    void deliver({
      id: newId(),
      from: "operator",
      text: BOOK_TEXT,
      at: Date.now(),
      action: "book",
    });
  /* tells the visitor this operator is writing, at most every few seconds */
  const write = (value: string) => {
    setText(value);
    if (
      !chat ||
      chat.status !== "open" ||
      !value.trim() ||
      Date.now() - toldTyping.current < TYPING_EVERY_MS
    )
      return;
    toldTyping.current = Date.now();
    void fetch(withBase("/api/chat/operator/typing"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat: chat.id }),
    }).catch(() => undefined);
  };
  const end = async () => {
    if (
      !chat ||
      !window.confirm("End this chat? The visitor can no longer write in it.")
    )
      return;
    try {
      const answer = await fetch(withBase("/api/chat/operator/close"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat: chat.id }),
      });
      if (!answer.ok) setNote("The chat could not be ended. Try again.");
    } catch {
      setNote("The chat could not be ended. Try again.");
    }
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send();
    }
  };

  const order = Object.values(chats).sort(
    (a, b) =>
      (a.status === "open" ? 0 : 1) - (b.status === "open" ? 0 : 1) ||
      b.lastAt - a.lastAt,
  );
  const openCount = order.filter((c) => c.status === "open").length;
  const linkWord =
    link === "live"
      ? away
        ? "Away"
        : "Online"
      : link === "offline"
        ? "Reconnecting"
        : "Connecting";

  return (
    <div className={`opc-desk ${active ? "has-chat" : ""}`}>
      <aside className="opc-side" aria-label="Chats">
        <header className="opc-brand">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[.18em] text-white/55 uppercase">
              <i
                aria-hidden="true"
                className="size-1.5 rounded-full bg-ndm-amber"
              />
              NewDermaMed
            </p>
            <h1 className="font-aeonik mt-2 text-[30px] leading-none tracking-[-0.02em] text-white">
              Live <em className="text-ndm-sky">chat</em>
            </h1>
          </div>
          <span
            className={`opc-link ${link === "live" && !away ? "is-live" : ""}`}
            role="status"
          >
            <i aria-hidden="true" />
            {linkWord}
          </span>
        </header>

        <p className="opc-count">
          <span>
            {openCount
              ? `${openCount} open ${openCount === 1 ? "chat" : "chats"}`
              : "No open chats"}
          </span>
          {waiting > 0 && <b>{waiting} waiting</b>}
        </p>
        <div className="opc-avail">
          <div className="opc-switch" role="group" aria-label="Your status">
            <button
              type="button"
              aria-pressed={!away}
              className={away ? "" : "is-on"}
              onClick={() => void changeStatus({ away: false })}
            >
              Available
            </button>
            <button
              type="button"
              aria-pressed={away}
              className={away ? "is-on is-away" : ""}
              onClick={() => void changeStatus({ away: true })}
            >
              Away
            </button>
          </div>
          <label className="opc-hours">
            <input
              type="checkbox"
              checked={hours === "clinic"}
              onChange={(e) =>
                void changeStatus({
                  hours: e.target.checked ? "clinic" : "always",
                })
              }
            />
            <span>Offer chat in clinic hours only</span>
          </label>
        </div>
        {alerts === "default" && (
          <button
            type="button"
            className="opc-alerts"
            onClick={() =>
              void Notification.requestPermission().then(setAlerts)
            }
          >
            Turn on alerts for new chats
          </button>
        )}
        {alerts === "denied" && (
          <p className="opc-alerts-off">
            Alerts are blocked in this browser’s settings. The sound still plays
            while this page is open.
          </p>
        )}

        <div className="opc-list">
          {order.length === 0 && (
            <div className="opc-quiet">
              <span aria-hidden="true" className="opc-quiet-mark">
                <ChatMark />
              </span>
              <p>Keep this page open. A new chat appears here with a sound.</p>
            </div>
          )}
          <ul role="list">
            {order.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => void open(c.id)}
                  className={`opc-item ${c.id === active ? "is-on" : ""} ${c.status === "open" ? "" : "is-closed"}`}
                >
                  <Face name={c.name} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <strong className="truncate text-[15px] font-semibold">
                        {c.name || "Visitor"}
                      </strong>
                      <time className="opc-item-time">
                        {day(c.lastAt || c.created)}
                      </time>
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-2">
                      <span className="opc-item-text">
                        {typing[c.id] ? (
                          <em className="opc-typing-word">typing…</em>
                        ) : c.lastText ? (
                          `${c.lastFrom === "operator" ? (c.takenBy && c.takenBy !== me ? "Clinic: " : "You: ") : ""}${c.lastText}`
                        ) : c.status === "open" ? (
                          "Waiting for a first message"
                        ) : (
                          "Ended"
                        )}
                      </span>
                      {unread[c.id] ? (
                        <span className="opc-dot">{unread[c.id]}</span>
                      ) : c.status === "open" && c.takenBy ? (
                        <span
                          className={`opc-taken ${c.takenBy === me ? "is-me" : ""}`}
                        >
                          {c.takenBy === me
                            ? "You"
                            : c.takenName || "Colleague"}
                        </span>
                      ) : c.status !== "open" ? (
                        <span className="opc-item-time">Ended</span>
                      ) : null}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <footer className="opc-me">
          <Face name={name || "Operator"} small />
          <p className="min-w-0 flex-1 truncate text-[13px] text-white/75">
            {name || "Signed in"}
          </p>
          <button type="button" onClick={onSignedOut} className="opc-out">
            Sign out
          </button>
        </footer>
      </aside>

      <section className="opc-main" aria-label="Conversation">
        {!chat ? (
          <div className="opc-empty">
            <span aria-hidden="true" className="opc-empty-mark">
              <ChatMark />
            </span>
            <h2 className="font-aeonik text-[clamp(28px,3vw,40px)] leading-[1.08] tracking-[-0.02em] text-ndm-ink">
              Choose a chat
              <br />
              <em className="text-ndm-deep">to start replying</em>
            </h2>
            <p className="mt-3 max-w-[38ch] text-[14.5px] leading-[1.55] text-ndm-muted">
              Visitors can start a chat from the site while you are available.
            </p>
          </div>
        ) : (
          <>
            <div className="opc-head">
              <button
                type="button"
                onClick={() => setActive(0)}
                className="opc-back"
                aria-label="Back to the chats"
              >
                <svg
                  viewBox="0 0 20 20"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12.5 4.5 7 10l5.5 5.5" />
                </svg>
              </button>
              <Face name={chat.name} />
              <div className="min-w-0 flex-1">
                <p className="font-aeonik truncate text-[20px] leading-[1.15] tracking-[-0.02em] text-ndm-ink">
                  {chat.name || "Visitor"}
                </p>
                <p className="mt-1 flex min-w-0 items-center gap-1.5 text-[12.5px] text-ndm-muted">
                  <span className="opc-chip truncate">
                    {chat.concerns || "No form sent"}
                  </span>
                  {chat.page && (
                    <span className="hidden truncate sm:inline">
                      from {chat.page}
                    </span>
                  )}
                </p>
              </div>
              {chat.phone && (
                <a
                  href={`tel:${chat.phone.replace(/[^\d+]/g, "")}`}
                  className="opc-reach"
                  title={chat.phone}
                >
                  <span className="hidden lg:inline">{chat.phone}</span>
                  <span className="lg:hidden">Call</span>
                </a>
              )}
              {chat.email && (
                <a
                  href={`mailto:${chat.email}`}
                  className="opc-reach hidden sm:inline-flex"
                  title={chat.email}
                >
                  Email
                </a>
              )}
              {chat.status === "open" && (
                <button
                  type="button"
                  onClick={() => void end()}
                  className="opc-end"
                >
                  End chat
                </button>
              )}
            </div>
            <div
              ref={log}
              className="opc-log bchat-op"
              role="log"
              aria-live="polite"
            >
              <p className="opc-day">Chat started {day(chat.created)}</p>
              {chat.takenBy && chat.takenBy !== me && chat.status === "open" ? (
                <p className="opc-heads-up">
                  {chat.takenName || "A colleague"} is answering this chat.
                </p>
              ) : null}
              {messages.map((m) => (
                <div key={m.id} className={`bchat-row is-${m.from}`}>
                  <p className="bchat-bubble">{m.text}</p>
                  {m.action === "book" && (
                    <span className="opc-sent-book">
                      Booking calendar button
                    </span>
                  )}
                  <time
                    className={`bchat-time ${m.failed ? "text-[#B4351F]!" : ""}`}
                  >
                    {m.failed ? "Not sent. Send it again" : clock(m.at)}
                  </time>
                </div>
              ))}
              {typing[chat.id] ? (
                <div className="bchat-row is-visitor">
                  <p className="bchat-bubble bchat-typing">
                    <span className="sr-only">The visitor is typing</span>
                    <i aria-hidden="true" />
                    <i aria-hidden="true" />
                    <i aria-hidden="true" />
                  </p>
                </div>
              ) : null}
              {chat.status !== "open" && (
                <p className="opc-day">This chat has ended</p>
              )}
              {note && <p className="opc-day text-[#B4351F]!">{note}</p>}
            </div>
            {chat.status === "open" && (
              <div className="opc-compose">
                {panel && (
                  <div
                    className="opc-replies"
                    role="region"
                    aria-label="Quick replies"
                  >
                    {replies.length === 0 && (
                      <p className="opc-replies-none">
                        No quick replies yet. Save the answers you write most
                        often.
                      </p>
                    )}
                    <ul role="list">
                      {replies.map((reply) => (
                        <li key={reply}>
                          <button
                            type="button"
                            className="opc-reply"
                            onClick={() => {
                              write(reply);
                              setPanel(false);
                            }}
                          >
                            {reply}
                          </button>
                          <button
                            type="button"
                            className="opc-reply-x"
                            aria-label="Remove this quick reply"
                            onClick={() =>
                              void saveReplies(
                                replies.filter((r) => r !== reply),
                              )
                            }
                          >
                            <svg
                              viewBox="0 0 20 20"
                              width="14"
                              height="14"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              aria-hidden="true"
                            >
                              <path d="m5 5 10 10M15 5 5 15" />
                            </svg>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <form
                      className="opc-reply-new"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const clean = draft.trim().slice(0, REPLY_MAX);
                        if (!clean || replies.includes(clean)) return;
                        setDraft("");
                        void saveReplies([...replies, clean]);
                      }}
                    >
                      <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        maxLength={REPLY_MAX}
                        placeholder="New quick reply"
                        aria-label="New quick reply"
                      />
                      <button
                        type="submit"
                        disabled={!draft.trim() || replies.length >= 30}
                      >
                        Save
                      </button>
                    </form>
                  </div>
                )}
                <div className="opc-tools">
                  <button
                    type="button"
                    className={`opc-tool ${panel ? "is-on" : ""}`}
                    aria-expanded={panel}
                    onClick={() => setPanel((on) => !on)}
                  >
                    Quick replies
                  </button>
                  <button
                    type="button"
                    className="opc-tool"
                    onClick={sendBooking}
                  >
                    Send booking calendar
                  </button>
                </div>
                <form
                  className="opc-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void send();
                  }}
                >
                  <textarea
                    value={text}
                    onChange={(e) => write(e.target.value)}
                    onKeyDown={onKey}
                    rows={1}
                    maxLength={MAX}
                    placeholder="Write a reply"
                    aria-label="Your reply"
                    className="opc-input"
                    enterKeyHint="send"
                  />
                  <button
                    type="submit"
                    className="opc-send"
                    disabled={!text.trim()}
                    aria-label="Send"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4 10h12M11 5l5 5-5 5" />
                    </svg>
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

/** A person's initials in a circle; the colour follows the name, so one person keeps one colour. */
function Face({ name, small = false }: { name: string; small?: boolean }) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const initials = (
    (words[0]?.[0] ?? "V") +
    (words.length > 1 ? (words[words.length - 1][0] ?? "") : "")
  ).toUpperCase();
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return (
    <span
      aria-hidden="true"
      className={`opc-face is-${sum % 4} ${small ? "is-small" : ""}`}
    >
      {initials}
    </span>
  );
}

const ChatMark = () => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 12a7.5 7.5 0 0 1-11 6.6L4 20l1.4-4.6A7.5 7.5 0 1 1 20 12Z" />
    <path d="M9 11h6M9 14h3.5" />
  </svg>
);
