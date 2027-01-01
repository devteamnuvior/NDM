"use client";

import { useId, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { BookChat } from "@/components/booking/book-chat";
import { BookOnline } from "@/components/booking/book-online";
import { Button } from "@/components/ui/button";
import { IconArrow, IconCheckBadge, IconPhone } from "@/components/ui/icons";
import {
  BOOK_CALL_TIMES,
  BOOK_CHOICE_STEP,
  BOOK_CLINIC_OPTIONS,
  BOOK_FLOW,
  BOOK_FLOW_SHORT,
  BOOK_INTEREST_GROUPS,
  BOOK_INTEREST_SECTIONS,
  BOOK_NOT_SURE,
  BOOK_OTHER,
  type BookPath,
} from "@/config/booking";
import { CHAT_AGENT } from "@/config/chat";
import { CLINICS } from "@/config/site";
import { tel } from "@/lib/routes";
import { withBase } from "@/lib/base-path";
import { keepOpenChat, readOpenChat } from "@/lib/chat/open-chat";
import { pushLead } from "@/lib/lead-event";

/* Note on borders: the prototype writes "border-ndm-ink/12" and "border-white/12" on a few elements, an
   opacity step its Tailwind 3 does not have, so those classes did nothing there and the borders took the
   default colour. Tailwind 4 would honour them and change the colour, so they are left out here. */

const FIELD =
  "block h-12 w-full rounded-[10px] border border-ndm-ink/15 bg-white px-3.5 font-inter text-[14.5px] text-ndm-ink placeholder:text-[#7D868D] outline-hidden transition focus:border-ndm-blue focus:ring-4 focus:ring-ndm-blue/15";

interface ChipProps {
  type?: "radio" | "checkbox";
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}

function BookChip({ type = "radio", name, value, checked, onChange, children }: ChipProps) {
  return (
    <label className="relative inline-flex cursor-pointer">
      <input type={type} name={name} value={value} checked={checked} onChange={onChange} className="peer absolute inset-0 m-0 cursor-pointer opacity-0" />
      <span className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-ndm-ink/15 bg-white px-3.5 font-inter text-[13.5px] leading-[1.3] text-ndm-ink transition-colors peer-checked:border-ndm-deep peer-checked:bg-ndm-deep peer-checked:text-white peer-hover:border-ndm-ink/40 peer-focus-visible:ring-4 peer-focus-visible:ring-ndm-blue/25">
        {children}
      </span>
    </label>
  );
}

/* a small check box pill ("Reach me by"): ticked or not, the box says which */
function BookTick({ name, value, checked, onChange, children }: Omit<ChipProps, "type">) {
  return (
    <label className="relative inline-flex cursor-pointer">
      <input type="checkbox" name={name} value={value} checked={checked} onChange={onChange} className="book-in absolute inset-0 m-0 cursor-pointer opacity-0" />
      <span className="book-opt book-opt-pill font-inter">
        <Tick />
        {children}
      </span>
    </label>
  );
}

/* the small numbered heading of a choice inside a step: the number turns into a tick once the choice is made */
function BookNum({ n, done = false, off = false, children }: { n: number; done?: boolean; off?: boolean; children: ReactNode }) {
  return (
    <p className={`book-num font-inter ${done ? "is-done" : ""} ${off ? "is-off" : ""}`}>
      <span aria-hidden="true" className="book-num-n">
        {done ? (
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2.5 6.4 5 8.8l4.5-5.3" />
          </svg>
        ) : (
          n
        )}
      </span>
      <span className="sr-only">{n}. </span>
      {children}
    </p>
  );
}

/* the organised picker: text tiles for the categories (concerns, then treatments), the options of the open
   category as check rows, and the two standing options; a number on a tile says how many of its options are chosen */
function BookPicker({ values, onPick, compact }: { values: string[]; onPick: (t: string) => void; compact: boolean }) {
  const found = BOOK_INTEREST_GROUPS.findIndex(([, xs]) => xs.some((x) => values.includes(x)));
  const [cat, setCat] = useState(found >= 0 ? found : 0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const key = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return;
    e.preventDefault();
    const n = (i + k + BOOK_INTEREST_GROUPS.length) % BOOK_INTEREST_GROUPS.length;
    setCat(n);
    tabs.current[n]?.focus();
  };
  const tab = (i: number) => {
    const [g, xs] = BOOK_INTEREST_GROUPS[i];
    const n = xs.filter((x) => values.includes(x)).length;
    return (
      <button
        key={g}
        ref={(el) => {
          tabs.current[i] = el;
        }}
        type="button"
        role="tab"
        aria-selected={i === cat}
        tabIndex={i === cat ? 0 : -1}
        onClick={() => setCat(i)}
        onKeyDown={(e) => key(e, i)}
        className={`book-cat font-inter ${i === cat ? "is-on" : ""}`}
      >
        <span className="book-cat-t">{g}</span>
        {n > 0 && (
          <span key={n} className="book-cat-n">
            {n}
            <span className="sr-only"> chosen</span>
          </span>
        )}
      </button>
    );
  };
  let from = 0;
  return (
    <div className={`book-pick ${compact ? "is-compact" : ""}`}>
      <div role="tablist" aria-label="Type of concern" className={compact ? "book-cats-row no-scrollbar" : "book-cats"}>
        {compact
          ? BOOK_INTEREST_GROUPS.map((_, i) => tab(i))
          : BOOK_INTEREST_SECTIONS.map(([name, count]) => {
              const start = from;
              from += count;
              return (
                <div key={name} role="presentation">
                  <p className="book-cats-h font-inter">{name}</p>
                  <div role="presentation" className="book-cats-g">
                    {BOOK_INTEREST_GROUPS.slice(start, start + count).map((_, i) => tab(start + i))}
                  </div>
                </div>
              );
            })}
      </div>
      <div className={`grid ${compact ? "mt-2.5" : "mt-4"}`}>
        {BOOK_INTEREST_GROUPS.map(([g, xs], gi) => (
          <div
            key={g}
            role="tabpanel"
            aria-label={g}
            aria-hidden={gi !== cat || undefined}
            inert={gi !== cat}
            className={`book-panel grid content-start gap-1.5 [grid-area:1/1] ${gi === cat ? "is-on" : "invisible"} ${compact ? "grid-cols-1 sm:grid-cols-2" : "sm:grid-cols-2"}`}
          >
            {xs.map((t, ti) => (
              <label key={t} className="relative flex cursor-pointer" style={{ "--i": ti } as CSSProperties}>
                <input type="checkbox" name="interest" value={t} checked={values.includes(t)} onChange={() => onPick(t)} tabIndex={gi === cat ? undefined : -1} className="book-in absolute inset-0 m-0 cursor-pointer opacity-0" />
                <span className="book-opt font-inter">
                  <Tick />
                  {t}
                </span>
              </label>
            ))}
          </div>
        ))}
      </div>
      <div className="book-alts">
        {[BOOK_NOT_SURE, BOOK_OTHER].map((t) => (
          <label key={t} className="relative inline-flex cursor-pointer">
            <input type="checkbox" name="interest" value={t} checked={values.includes(t)} onChange={() => onPick(t)} className="book-in absolute inset-0 m-0 cursor-pointer opacity-0" />
            <span className="book-alt font-inter">
              {t}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

/* the check box of an option row: the tick draws itself when the row is chosen */
function Tick() {
  return (
    <i aria-hidden="true" className="book-check">
      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path pathLength={1} d="M2.5 6.4 5 8.8l4.5-5.3" />
      </svg>
    </i>
  );
}

interface FormState {
  interest: string[];
  via: string[];
  first: string;
  callTime: string;
  clinic: string;
  other: string;
  visia: boolean;
}

const EMPTY: FormState = { interest: [], via: ["Call", "Text", "Email"], first: "", callTime: "", clinic: "", other: "", visia: true };

interface BookFormProps {
  /** id for the confirmation heading, so a dialog can point at it. */
  thanksId?: string;
  /** Show the dark "Your appointment" summary beside the form on wide screens. */
  summary?: boolean;
  /** The smaller form used in treatment page heroes. */
  compact?: boolean;
  /** In the pop-up: Back and Continue stay at the bottom of the dialog, centred, at full size. */
  dock?: boolean;
}

/**
 * Consultation booking, shared by the booking section and the Book Free Consultation pop-up: the concern,
 * then contact details (so every request reaches the team), then a choice: book a time now, or ask us to
 * call. The request goes to POST /api/booking, which saves it in WordPress as a "Consultation" record.
 * "Book a time now" then opens the clinic's own online booking calendar (BookOnline), where the day and
 * time are chosen; a call request shows its thank-you only once it was saved. No payment is taken. The clinic is
 * chosen on the site for both (user, 2026-11-19), so the request and its email say which one.
 */
export function BookForm({ thanksId, summary = false, compact = false, dock = false }: BookFormProps) {
  const box = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  /* A chat this tab still has open (a reload, another page, the pop-up closed and opened again): the pop-up's form
     goes straight back to it. Only the pop-up does this: it is drawn in the browser only, so reading the tab's
     storage while drawing is safe there. */
  const [back] = useState(() => (dock && typeof window !== "undefined" ? readOpenChat() : null));
  const [path, setPath] = useState<BookPath | null>(back ? "call" : null);
  const [sent, setSent] = useState(back !== null);
  const [err, setErr] = useState("");
  const [f, setF] = useState<FormState>(back ? { ...EMPTY, first: back.first, visia: back.visia } : EMPTY);
  const [hold, setHold] = useState(0);
  const [busy, setBusy] = useState(false);
  const [calendar, setCalendar] = useState(false);
  /* the live chat offered with the saved request while an operator is online: its pass stays in memory only */
  const [chat, setChat] = useState<string | null>(back?.token ?? null);
  /* after the request was saved: "Chat with us now" or "Have us contact you" (user, 2026-11-29). `offer` is the
     pass that opens the chat for this request and whether an operator was online when it was sent. */
  const [offer, setOffer] = useState<{ pass: string; online: boolean } | null>(null);
  const [after, setAfter] = useState<"choice" | "thanks">("choice");
  const [chatNote, setChatNote] = useState("");
  const uid = useId();

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setErr("");
    setF((o) => ({ ...o, [k]: v }));
  };
  const toggleVia = (v: string) => {
    setErr("");
    setF((o) => ({ ...o, via: o.via.includes(v) ? o.via.filter((x) => x !== v) : [...o.via, v] }));
  };
  const otherBox = () => box.current?.querySelector<HTMLInputElement>('input[name="other"]');
  /* "Something else" opens the text box; "Not sure, I'd like a skin analysis" switches the free VISIA analysis back on */
  const pick = (t: string) => {
    setErr("");
    const has = f.interest.includes(t);
    setF((o) => ({ ...o, interest: has ? o.interest.filter((x) => x !== t) : [...o.interest, t], visia: !has && t.startsWith("Not sure") ? true : o.visia }));
    if (t === BOOK_OTHER && !has) setTimeout(() => otherBox()?.focus(), 60);
  };

  /* without the choice step (BOOK_CHOICE_STEP) the form ends at the details, which send it */
  const flow = BOOK_CHOICE_STEP ? BOOK_FLOW[path ?? "book"] : BOOK_FLOW_SHORT;
  const keyOf = (n: number) => (n < 3 ? String(n) : "3c");
  const cur = keyOf(step);
  const go = (n: number) => {
    setErr("");
    setStep(n);
    /* keeps the new step's question in view on phones */
    setTimeout(() => {
      const l = box.current?.querySelector<HTMLElement>(`[data-step="${keyOf(n)}"] legend`);
      if (l) {
        l.focus({ preventScroll: true });
        l.scrollIntoView({ block: "nearest" });
      }
    }, 30);
  };
  const detailsOk = () => {
    const fs = box.current?.querySelector('[data-step="1"]');
    const bad = fs ? Array.from(fs.querySelectorAll<HTMLInputElement>("input[required]")).find((i) => !i.checkValidity()) : null;
    if (bad) {
      setErr("Please add your name, mobile number and a valid email.");
      bad.focus();
      return false;
    }
    if (!f.via.length) {
      setErr("Please choose at least one way to reach you.");
      return false;
    }
    return true;
  };
  const choose = (p: BookPath) => {
    if (!f.clinic) {
      setErr("Please choose a clinic first.");
      box.current?.querySelector<HTMLInputElement>('input[name="clinic"]')?.focus();
      return;
    }
    if (p === "book") {
      void send("book");
      return;
    }
    setPath(p);
    go(3);
  };
  const next = () => {
    if (step === 0 && !f.interest.length) {
      setErr("Please choose at least one option.");
      return;
    }
    if (step === 0 && f.interest.includes(BOOK_OTHER) && !f.other.trim()) {
      setErr("Please tell us in a few words what you’d like to address.");
      otherBox()?.focus();
      return;
    }
    if (step === 1 && !detailsOk()) return;
    go(step + 1);
  };
  /* Saves the request. "book": the details are saved, then the clinic's booking calendar opens; it opens
     too when they could not be saved (the calendar asks for them itself), unless the form's own checks
     turned them down. "call": the thank-you shows only once the request was saved. */
  const send = async (p: BookPath) => {
    const form = box.current;
    if (!form || busy) return;
    const field = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value ?? "";
    const height = form.offsetHeight;
    const done = () => {
      setHold(height);
      setPath(p);
      setSent(true);
      if (p === "book") setCalendar(true);
    };
    setErr("");
    setBusy(true);
    let problem = `Your request could not be sent right now. Please try again in a moment, or call ${clinicPhone}.`;
    try {
      const answer = await fetch(withBase("/api/booking"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interests: f.interest,
          other: f.other,
          visia: f.visia,
          first: f.first,
          last: field("last"),
          phone: field("phone"),
          email: field("email"),
          via: f.via,
          path: p === "book" ? "online" : BOOK_CHOICE_STEP ? "call" : "contact",
          clinic: BOOK_CHOICE_STEP ? f.clinic : undefined,
          callTime: p === "call" && BOOK_CHOICE_STEP ? f.callTime : undefined,
          page: window.location.pathname,
          company: field("ndm_hp"),
        }),
      });
      const result = (await answer.json().catch(() => null)) as { ok?: boolean; reason?: string; message?: string; chat?: { pass: string; online: boolean } } | null;
      if (answer.ok && result?.ok === true) {
        setOffer(result.chat && typeof result.chat.pass === "string" ? { pass: result.chat.pass, online: result.chat.online === true } : null);
        setAfter(result.chat ? "choice" : "thanks");
      }
      if (answer.ok && result?.ok === true) pushLead(compact ? "lead-page" : thanksId ? "lead-popup" : "lead-section", { bookPath: p === "book" ? "online" : "call" });
      if ((answer.ok && result?.ok === true) || (p === "book" && result?.reason !== "invalid")) {
        done();
        return;
      }
      if (typeof result?.message === "string" && result.message) problem = result.message;
    } catch {
      /* no connection: the message above, or on to the calendar */
      if (p === "book") {
        done();
        return;
      }
    } finally {
      setBusy(false);
    }
    setErr(problem);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!BOOK_CHOICE_STEP) {
      /* the details are the last step: they send the request */
      if (step < flow.length - 1) next();
      else if (detailsOk()) void send("call");
      return;
    }
    if (step === 2) {
      setErr("Choose how to continue: book a time now, or have us call you.");
      return;
    }
    if (step < flow.length - 1) {
      next();
      return;
    }
    if (!f.callTime) {
      setErr("Please choose a time of day.");
      return;
    }
    void send("call");
  };
  const reset = () => {
    setSent(false);
    setChat(null);
    keepOpenChat(null);
    setOffer(null);
    setAfter("choice");
    setChatNote("");
    setCalendar(false);
    setPath(null);
    setF((o) => ({ ...o, interest: [], other: "", visia: true, callTime: "", clinic: "" }));
    go(0);
  };

  /* the clinic step's cards: the name, and the intersection under it */
  const BOOK_CLINIC_CHOICES: [string, string, string][] = [
    ...BOOK_CLINIC_OPTIONS.map(([v, t]): [string, string, string] => [v, t.split(", ")[0], t.split(", ")[1] ?? ""]),
    ["Either", "Either clinic", "No preference"],
  ];
  const clinicName = (v: string) => (v === "Either" ? "Either clinic" : (BOOK_CLINIC_OPTIONS.find(([x]) => x === v)?.[1] ?? v));
  const clinicPhone = CLINICS[0].phone;
  const legend = `scroll-mt-24 font-aeonik ${compact ? "text-[20px]" : "text-[clamp(19px,1.6vw,22px)]"} font-normal leading-[1.15] tracking-[-0.02em] text-ndm-ink outline-hidden`;
  const label = "mb-1.5 block font-inter text-[13px] font-semibold text-ndm-ink";
  /* The prototype also puts "items-start" on the two choice tiles, but its Tailwind 3 lets "items-center"
     win when both are present, so the tiles are centred; "items-start" is left out to keep them that way. */
  const tile = "flex min-h-[64px] items-center gap-3 rounded-[14px] border px-4 py-3 text-left font-inter transition-colors focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ndm-blue/25";
  const concern = f.interest.map((t) => (t === BOOK_OTHER ? f.other.trim() || BOOK_OTHER : t)).join(", ");
  const visiaRow: [string, string | null] = ["VISIA® skin analysis", f.visia ? "Included, free" : "Not added"];
  const rows: [string, string | null][] =
    !BOOK_CHOICE_STEP
      ? [["Concerns", concern], visiaRow, ["Next step", "We contact you"]]
      : path === "call"
      ? [["Concerns", concern], visiaRow, ["Next step", "We call you"], ["Best time", f.callTime], ["Clinic", clinicName(f.clinic)]]
      : [["Concerns", concern], visiaRow, ["Clinic", f.clinic ? clinicName(f.clinic) : null], ["Next step", null]];
  const stepClass = (k: string) => `book-step ${cur === k ? "" : "is-off"}`;
  const stepAttr = (k: string) => ({ "aria-hidden": cur !== k || undefined, inert: cur !== k });

  /* "Chat with us now": opens the chat for the saved request and rings the operators */
  const startChat = async () => {
    if (!offer || busy) return;
    setBusy(true);
    setChatNote("");
    try {
      const answer = await fetch(withBase("/api/chat/start"), { method: "POST", headers: { Authorization: `Bearer ${offer.pass}` } });
      const result = (await answer.json().catch(() => null)) as { ok?: boolean; token?: string } | null;
      if (answer.ok && result?.ok && typeof result.token === "string") {
        setChat(result.token);
        keepOpenChat({ token: result.token, first: f.first, visia: f.visia });
        return;
      }
      setOffer({ ...offer, online: false });
      setChatNote("Our team is not online right now. We’ll contact you within one business day.");
    } catch {
      setChatNote("The chat could not be opened. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (sent && chat && path === "call") {
    return (
      <div className="flex min-w-0 flex-1 flex-col" style={{ minHeight: hold || undefined }}>
        <BookChat key={chat} token={chat} first={f.first} visia={f.visia} direct={back?.direct === true && back.token === chat} thanksId={thanksId} onGone={reset} />
      </div>
    );
  }
  if (sent && offer && after === "choice" && path === "call") {
    const ways = f.via.length ? f.via.map((v) => v.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " or $1") : "phone or email";
    return (
      <div className="bnext flex min-w-0 flex-1 flex-col">
        <p className="bnext-done font-inter">
          <span aria-hidden="true" className="book-tick">
            <IconCheckBadge />
          </span>
          Request received
        </p>
        <p id={thanksId} role="status" className="mt-3 font-aeonik text-[clamp(24px,2.2vw,30px)] leading-[1.12] tracking-[-0.02em] text-ndm-ink">
          Thank you{f.first ? `, ${f.first}` : ""}. <em className="text-ndm-deep">What’s next?</em>
        </p>

        <button type="button" disabled={busy || !offer.online} aria-busy={busy || undefined} onClick={() => void startChat()} className={`bnext-chat font-inter ${offer.online ? "" : "is-offline"}`}>
          <span className="bnext-chat-words">
            <span className="bnext-pill">
              <i aria-hidden="true" />
              {offer.online ? "Online now" : "Offline right now"}
            </span>
            <span className="bnext-title font-aeonik">Chat with us now</span>
            <span className="bnext-text">{offer.online ? "Book your time or ask us anything." : "We’re offline right now. We’ll contact you instead."}</span>
            {offer.online && <span className="bnext-go">{busy ? "Opening…" : "Start chat"}</span>}
          </span>
          <span aria-hidden="true" className="bnext-scene">
            <span className="bnext-hi is-1">Hi{f.first ? ` ${f.first}` : ""}, I’m here.</span>
            <span className="bnext-hi is-2">Shall I book your time now?</span>
            <span className="bnext-face">
              {/* eslint-disable-next-line @next/next/no-img-element -- a 58px photo, the same file the chat button shows */}
              <img src={withBase(CHAT_AGENT.img)} alt="" />
              <i />
            </span>
          </span>
        </button>

        <button type="button" disabled={busy} onClick={() => setAfter("thanks")} className="bnext-call font-inter">
          <span aria-hidden="true" className="bnext-icon">
            <IconPhone size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-semibold text-ndm-ink">Have us contact you</span>
            <span className="mt-0.5 block text-[13.5px] leading-[1.45] text-ndm-muted">By {ways}, within one business day.</span>
          </span>
          <span className="bnext-go">Contact me</span>
        </button>
        <p role="alert" className={`font-inter text-[13px] leading-[19px] text-[#B4351F] ${chatNote ? "mt-2" : ""}`}>
          {chatNote}
        </p>
      </div>
    );
  }
  if (sent) {
    return (
      <div role="status" className="bdone flex flex-1 flex-col items-start justify-center gap-3 py-4" style={{ minHeight: offer ? undefined : hold || undefined }}>
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-ndm-amber text-white">
          <IconCheckBadge />
        </span>
        {path === "book" ? (
          <>
            <p id={thanksId} className="font-aeonik text-[clamp(24px,2.2vw,30px)] leading-[1.15] tracking-[-0.02em] text-ndm-ink">
              One last step{f.first ? `, ${f.first}` : ""}.
            </p>
            <p className="max-w-[46ch] font-inter text-[14.5px] leading-[1.55] text-ndm-muted">
              {f.clinic && f.clinic !== "Either" ? `Choose ${clinicName(f.clinic).split(",")[0]}, then your day and time in our booking calendar.` : "Choose your clinic, day and time in our booking calendar."} Your free consultation{f.visia ? ", with your VISIA® skin analysis," : ""} is booked once the calendar confirms it.
            </p>
            <Button as="button" type="button" v="ink" onClick={() => setCalendar(true)}>
              Open the booking calendar
            </Button>
            <p className="font-inter text-[13px] leading-[1.5] text-ndm-muted">
              Prefer to talk? Call{" "}
              <a href={withBase(tel(clinicPhone))} className="font-semibold text-ndm-ink hover:underline">
                {clinicPhone}
              </a>
              .
            </p>
            <BookOnline open={calendar} onClose={() => setCalendar(false)} />
          </>
        ) : (
          <>
            <p id={thanksId} className="font-aeonik text-[clamp(24px,2.2vw,30px)] leading-[1.15] tracking-[-0.02em] text-ndm-ink">
              Request sent{f.first ? `, ${f.first}` : ""}.
            </p>
            <p className="max-w-[46ch] font-inter text-[14.5px] leading-[1.55] text-ndm-muted">
              {BOOK_CHOICE_STEP ? (
                <>
                  We’ll call you in the <b className="font-semibold text-ndm-ink">{f.callTime.toLowerCase()}</b> within one business day
                </>
              ) : (
                "We’ll contact you within one business day"
              )}{" "}
              to find a time for your consultation{f.visia ? " and VISIA® skin analysis" : ""}.
            </p>
          </>
        )}
        <button type="button" onClick={reset} className="font-inter text-[14px] font-semibold text-ndm-deep hover:underline">
          Book another visit
        </button>
      </div>
    );
  }

  const alert = (
    <p role="alert" className={dock ? "mb-2.5 text-center font-inter text-[13px] leading-[19px] text-[#B4351F]" : "mt-3 min-h-[19px] font-inter text-[13px] leading-[19px] text-[#B4351F]"}>
      {err}
    </p>
  );
  const body = (
    <form ref={box} onSubmit={submit} noValidate className={`flex min-w-0 flex-1 flex-col ${dock ? "book-docked" : ""}`}>
      <div className="flex items-center gap-3">
        <div className="grid flex-1 gap-1.5" style={{ gridTemplateColumns: `repeat(${flow.length},minmax(0,1fr))` }} aria-hidden="true">
          {flow.map((s, i) => (
            <span key={s} className={`h-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-ndm-amber" : "bg-ndm-ink/10"}`} />
          ))}
        </div>
        {/* the step's name is said by the question under it: here it is for screen readers only */}
        <p className="shrink-0 font-inter text-[12.5px] leading-none text-ndm-muted">
          <span className="sr-only">Step </span>
          <span className="text-ndm-ink">{step + 1}</span> of {flow.length}
          <span className="sr-only"> · {flow[step]}</span>
        </p>
      </div>

      <div className={`book-steps grid ${dock ? "mt-3 sm:mt-4" : "mt-4"}`}>
        <fieldset data-step="0" className={stepClass("0")} {...stepAttr("0")}>
          <legend tabIndex={-1} className={legend}>
            What would you like to address?
          </legend>
          <div className={dock ? "mt-3 sm:mt-4" : "mt-4"}>
            <BookPicker values={f.interest} onPick={pick} compact={compact} />
          </div>
          {f.interest.includes(BOOK_OTHER) && (
            <label className="mt-3 block max-w-[440px]">
              <span className={label}>Tell us in a few words</span>
              <input
                name="other"
                maxLength={80}
                autoComplete="off"
                value={f.other}
                onChange={(e) => set("other", e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    next();
                  }
                }}
                placeholder="For example: neck lines, or a treatment you have in mind"
                className={`${FIELD} h-11!`}
              />
            </label>
          )}
          <label className={`flex cursor-pointer items-center gap-3 rounded-[14px] border bg-white px-4 font-inter ${compact ? "mt-3 py-2.5" : dock ? "mt-3 py-2.5 sm:py-3" : "mt-5 py-3"}`}>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-semibold text-ndm-ink">Include my free VISIA® skin analysis</span>
              <span className={`mt-0.5 block text-[12.5px] leading-[1.45] text-ndm-muted ${compact ? "hidden" : dock ? "max-sm:hidden" : ""}`}>So you and your provider can see your skin in detail before planning anything.</span>
            </span>
            <input type="checkbox" role="switch" name="visia" checked={f.visia} onChange={(e) => set("visia", e.target.checked)} className="peer sr-only" />
            <span
              aria-hidden="true"
              className="relative h-6 w-11 shrink-0 rounded-full bg-ndm-ink/20 transition-colors peer-checked:bg-ndm-deep peer-focus-visible:ring-4 peer-focus-visible:ring-ndm-blue/25 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-[0_1px_3px_rgba(11,15,19,.3)] after:transition-transform peer-checked:after:translate-x-5"
            />
          </label>
        </fieldset>

        <fieldset data-step="1" className={stepClass("1")} {...stepAttr("1")}>
          <legend tabIndex={-1} className={legend}>
            How can we reach you?
          </legend>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <label>
              <span className={label}>First name</span>
              <input required name="first" autoComplete="given-name" value={f.first} onChange={(e) => set("first", e.target.value)} className={`${FIELD} h-11!`} />
            </label>
            <label>
              <span className={label}>Last name</span>
              <input required name="last" autoComplete="family-name" className={`${FIELD} h-11!`} />
            </label>
            <label>
              <span className={label}>Mobile number</span>
              <input required type="tel" name="phone" autoComplete="tel" className={`${FIELD} h-11!`} />
            </label>
            <label>
              <span className={label}>Email</span>
              <input required type="email" name="email" autoComplete="email" className={`${FIELD} h-11!`} />
            </label>
          </div>
          <div role="group" aria-labelledby={`${uid}-via`} className="mt-4">
            <p id={`${uid}-via`} className="font-inter text-[13px] font-semibold text-ndm-ink">
              Reach me by <span className="font-normal text-ndm-muted">(untick any you’d rather we didn’t use)</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["Call", "Text", "Email"].map((t) => (
                <BookTick key={t} name="via" value={t} checked={f.via.includes(t)} onChange={() => toggleVia(t)}>
                  {t}
                </BookTick>
              ))}
            </div>
          </div>
          <p className="mt-3 font-inter text-[12px] text-ndm-muted">Please don’t include medical details. We use your details only to arrange your visit.</p>
          {/* left empty by people, filled in by form-filling robots */}
          <input type="text" name="ndm_hp" tabIndex={-1} autoComplete="off" data-1p-ignore="" data-lpignore="true" aria-hidden="true" className="hidden" />
        </fieldset>

        <fieldset data-step="2" className={stepClass("2")} {...stepAttr("2")}>
          <legend tabIndex={-1} className={legend}>
            Choose your clinic, then how to book
          </legend>
          <BookNum n={1} done={!!f.clinic}>
            Which clinic would you like to visit?
          </BookNum>
          <div className={`mt-2.5 grid gap-1.5 ${compact ? "" : "sm:grid-cols-3"}`} role="radiogroup" aria-label="Which clinic would you like to visit?">
            {BOOK_CLINIC_CHOICES.map(([v, name, where]) => (
              <label key={v} className="relative flex cursor-pointer">
                <input type="radio" name="clinic" value={v} checked={f.clinic === v} onChange={() => set("clinic", v)} className="book-in absolute inset-0 m-0 cursor-pointer opacity-0" />
                <span className="book-opt book-opt-clinic font-inter">
                  <i aria-hidden="true" className="book-radio" />
                  <span className="min-w-0">
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-[12px] text-ndm-muted">{where}</span>
                  </span>
                </span>
              </label>
            ))}
          </div>
          <BookNum n={2} off={!f.clinic}>
            How would you like to book?
            {!f.clinic && <span className="font-normal text-ndm-muted"> Choose a clinic first.</span>}
          </BookNum>
          <div className={`book-ways mt-2.5 grid gap-3 ${f.clinic ? "" : "is-waiting"} ${compact ? "" : "sm:grid-cols-2"}`}>
            <button type="button" disabled={busy} aria-busy={busy || undefined} onClick={() => choose("book")} className={`${tile} min-h-[88px] sm:min-h-[96px] border-ndm-deep bg-ndm-deep text-white hover:border-[var(--site-dark)] hover:bg-[var(--site-dark)]`}>
              <span aria-hidden="true" className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
                  <path d="M3.5 9.5h17M8 3v4M16 3v4" />
                </svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-aeonik text-[clamp(20px,1.6vw,23px)] leading-[1.15] tracking-[-0.01em]">Book a time now</span>
                <span className="mt-1.5 block text-[14px] leading-[1.45] text-white/85">Choose a day and time.</span>
              </span>
              <IconArrow size={15} className="mt-2 shrink-0" />
            </button>
            <button type="button" disabled={busy} onClick={() => choose("call")} className={`${tile} min-h-[88px] sm:min-h-[96px] border-ndm-ink/15 bg-white text-ndm-ink hover:border-ndm-ink/40`}>
              <span aria-hidden="true" className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-ndm-blue/10 text-ndm-deep">
                <IconPhone size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-aeonik text-[clamp(20px,1.6vw,23px)] leading-[1.15] tracking-[-0.01em]">Have us call you</span>
                <span className="mt-1.5 block text-[14px] leading-[1.45] text-ndm-muted">No payment. We call within one business day.</span>
              </span>
              <IconArrow size={15} className="mt-2 shrink-0 text-ndm-deep" />
            </button>
          </div>
        </fieldset>

        <fieldset data-step="3c" className={stepClass("3c")} {...stepAttr("3c")}>
          <legend tabIndex={-1} className={legend}>
            When’s a good time to call?
          </legend>
          <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Time of day">
            {BOOK_CALL_TIMES.map((t) => (
              <BookChip key={t} name="calltime" value={t} checked={f.callTime === t} onChange={() => set("callTime", t)}>
                {t}
              </BookChip>
            ))}
          </div>
          <p className="mt-3 font-inter text-[12px] text-ndm-muted">No payment needed. Our team calls to find a time that suits you.</p>
        </fieldset>
      </div>

      {!dock && alert}
      <div className={dock ? "book-dock" : "mt-auto flex min-h-[60px] items-center gap-2.5 pt-3 sm:flex-wrap"}>
        {dock && err ? alert : null}
        <div className={dock ? "flex items-center justify-center gap-2.5" : "contents"}>
          {step > 0 && (
            <Button as="button" type="button" v="line" sm={!dock} disabled={busy} onClick={() => go(step - 1)}>
              Back
            </Button>
          )}
          {/* own keys, so Continue is never reused as the submit button (that would submit the step it just opened) */}
          {BOOK_CHOICE_STEP && step === 2 ? null : step < flow.length - 1 ? (
            <Button key="next" as="button" type="button" v="ink" sm={!dock} onClick={next} className={dock ? "book-dock-go" : undefined}>
              Continue
            </Button>
          ) : (
            <Button key="call" as="button" type="submit" v="ink" disabled={busy} aria-busy={busy || undefined} className={dock ? "book-dock-go" : "min-w-0 flex-1 sm:flex-none"}>
              {BOOK_CHOICE_STEP ? "Request a call" : "Continue"}
            </Button>
          )}
        </div>
      </div>
    </form>
  );

  if (!summary) return body;
  return (
    <div className="grid flex-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,260px)]">
      {body}
      <aside className="book-sum hidden flex-col rounded-[20px] p-5 text-white lg:flex" aria-label="Your appointment">
        <p className="font-inter text-[11.5px] tracking-[.16em] text-white/60 uppercase">Your appointment</p>
        <dl className="mt-3 grid gap-3">
          {rows.map(([k, v]) => (
            <div key={k} className="border-b pb-3">
              <dt className="font-inter text-[11px] tracking-[.12em] text-white/55 uppercase">{k}</dt>
              <dd className={`mt-1 font-aeonik text-[16.5px] leading-[1.3] ${v ? "text-white" : "tt-strong text-white/45"}`}>{v || "Not chosen yet"}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-auto pt-5 font-inter text-[12.5px] leading-[1.5] text-white/65">
          Prefer to talk? Call{" "}
          {CLINICS.map((c) => (
            <a key={c.id} href={withBase(tel(c.phone))} className="block font-semibold text-white hover:underline">
              {c.name} {c.phone}
            </a>
          ))}
        </p>
      </aside>
    </div>
  );
}
