"use client";

import { Fragment, useEffect, useState } from "react";
import { BF_SALE } from "@/config/black-friday";

export interface BfClock {
  /** The sale has started. */
  live: boolean;
  /** The sale has ended. */
  over: boolean;
  /** The sale has no last day: once it is live there is nothing to count down to. */
  open: boolean;
  /** Share of the sale that has passed (0 to 1). */
  pct: number;
  d: number;
  h: number;
  m: number;
  s: number;
}

/** Time left until the sale starts, or, once it has, until it ends (Black Friday unless another sale is given). Browser only: it reads the clock. */
export function useBfClock(step = 1000, sale: { start: string | number; end: string | number | null } = BF_SALE): BfClock {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    /* a changed step (a panel that opens) reads the clock at once, not one step later */
    const first = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), step);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [step]);
  const start = new Date(sale.start).getTime();
  const end = sale.end === null ? null : new Date(sale.end).getTime();
  const live = now >= start;
  const ms = Math.max(0, (live ? (end ?? now) : start) - now);
  return {
    live,
    over: end !== null && now > end,
    open: end === null,
    pct: live && end !== null ? Math.min(1, (now - start) / (end - start)) : 0,
    d: Math.floor(ms / 864e5),
    h: Math.floor((ms % 864e5) / 36e5),
    m: Math.floor((ms % 36e5) / 6e4),
    s: Math.floor((ms % 6e4) / 1e3),
  };
}

function Digits({ v }: { v: number }) {
  return (
    <span className="bft-num font-aeonik">
      {String(v)
        .padStart(2, "0")
        .split("")
        .map((c, i) => (
          /* keyed by its value, so a changed digit is a new element and rolls in */
          <span key={`${i}-${c}`} className="bft-dig">
            {c}
          </span>
        ))}
    </span>
  );
}

/** The countdown: four dark tiles with rolling digits. `lead` replaces the words read before the time. */
export function BfTimer({ t, size = "md", lead }: { t: BfClock; size?: "md" | "lg"; lead?: string }) {
  const cells: [number, string][] = [
    [t.d, "Days"],
    [t.h, "Hours"],
    [t.m, "Mins"],
    [t.s, "Secs"],
  ];
  return (
    <div className={`bft bft-${size}`} role="timer" aria-label={`${lead ?? (t.live ? "Offers end in" : `${BF_SALE.name} starts in`)} ${t.d} days, ${t.h} hours and ${t.m} minutes`}>
      {cells.map(([n, label], k) => (
        <Fragment key={label}>
          {k > 0 && (
            <span className="bft-sep font-aeonik" aria-hidden="true">
              :
            </span>
          )}
          <span className="bft-cell" aria-hidden="true">
            <span className="bft-tile">
              <Digits v={n} />
            </span>
            <span className="bft-lab">{label}</span>
          </span>
        </Fragment>
      ))}
    </div>
  );
}
