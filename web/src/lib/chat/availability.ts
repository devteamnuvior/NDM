import "server-only";
import { FEATURES } from "@/config/features";
import { HOURS } from "@/config/site";
import { operatorsOnline } from "@/lib/chat/hub";
import { readChatSettings } from "@/lib/wordpress/chat";

/**
 * Whether the live chat is offered to a visitor right now (user, 2026-11-29): the feature is on, an operator
 * who is not "Away" has the operators' page open, and, when the operators chose "clinic hours only", the clinic
 * is open in Toronto time. The clinic's hours are read from HOURS in config/site.ts, the same lines the site
 * shows; a day those lines do not name (Sunday) is closed.
 */

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** "10am", "5:30pm" as minutes after midnight, or null. */
function minutes(text: string): number | null {
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(text.trim());
  if (!m) return null;
  const hour = (Number(m[1]) % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0);
  return hour * 60 + Number(m[2] ?? 0);
}

/** The opening minutes of each weekday (0 = Sunday), from lines like ["Monday – Friday", "10am – 7pm"]. */
function week(): ([number, number] | null)[] {
  const out: ([number, number] | null)[] = DAYS.map(() => null);
  for (const [days, hours] of HOURS) {
    const [from, to] = hours.split(/\s*[–-]\s*/).map(minutes);
    const [first, last = first] = days.toLowerCase().split(/\s*[–-]\s*/).map((d) => DAYS.indexOf(d.trim()));
    if (from === null || from === undefined || to === null || to === undefined || first === undefined || first < 0 || last < 0) continue;
    for (let d = first; ; d = (d + 1) % 7) {
      out[d] = [from, to];
      if (d === last) break;
    }
  }
  return out;
}

/** True while the clinic is open, in Toronto time. */
export function clinicOpen(now = new Date()): boolean {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const today = week()[DAYS.indexOf(get("weekday").toLowerCase())];
  const minute = Number(get("hour")) * 60 + Number(get("minute"));
  return today !== null && today !== undefined && minute >= today[0] && minute < today[1];
}

/* the operators' "clinic hours only" setting, kept by WordPress and looked up again every minute */
type Hours = "always" | "clinic";
const store = globalThis as typeof globalThis & { __ndmChatHours?: { value: Hours; at: number } };
const kept = (store.__ndmChatHours ??= { value: "always", at: 0 });

export function chatHours(): Hours {
  if (Date.now() - kept.at > 60_000) {
    kept.at = Date.now();
    readChatSettings()
      .then((settings) => {
        kept.value = settings.hours;
      })
      .catch(() => undefined);
  }
  return kept.value;
}

/** An operator just changed the setting on this server: no need to wait for the next look-up. */
export function rememberChatHours(value: Hours): void {
  kept.value = value;
  kept.at = Date.now();
}

export const chatAvailable = (): boolean => FEATURES.liveChat && operatorsOnline() > 0 && (chatHours() === "always" || clinicOpen());
