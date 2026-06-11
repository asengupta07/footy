"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Countdown from "@/components/Countdown";

const IST = "Asia/Kolkata";

function istDateKey(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export default function SpecialsReminder({
  userId,
  locksAt,
}: {
  userId: string;
  locksAt: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (Date.now() >= new Date(locksAt).getTime()) return;

    const storageKey = `specials-reminder:${userId}:${istDateKey()}`;
    if (localStorage.getItem(storageKey)) return;

    const showTimer = window.setTimeout(() => {
      localStorage.setItem(storageKey, "shown");
      setOpen(true);
    }, 0);
    return () => window.clearTimeout(showTimer);
  }, [locksAt, userId]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-background/85 p-4 backdrop-blur-md"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="specials-reminder-title"
        className="glass ticker-pop w-full max-w-md border-gold/35 p-6 shadow-2xl shadow-black/50"
      >
        <div className="mb-2 text-xs font-mono uppercase tracking-[0.2em] text-gold">
          daily team-sheet reminder
        </div>
        <h2 id="specials-reminder-title" className="font-display text-2xl font-bold">
          lock in your specials
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Pick your champion, awards, group winners, dark horse, and total goals. You can edit
          everything until Matchday 2 begins.
        </p>
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
          <span className="text-muted">specials close in </span>
          <span className="font-semibold text-gold">
            <Countdown to={locksAt} />
          </span>
        </div>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="px-3 py-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            later today
          </button>
          <Link
            href="/specials"
            onClick={() => setOpen(false)}
            className="rounded-lg bg-pitch px-5 py-2.5 font-display text-sm font-bold text-background transition-colors hover:bg-pitch-dim"
          >
            make my picks
          </Link>
        </div>
      </div>
    </div>
  );
}
