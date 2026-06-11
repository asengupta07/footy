"use client";

import { useSyncExternalStore } from "react";

const TICK_MS = 30_000;

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, TICK_MS);
  return () => clearInterval(id);
}

// time quantized to the tick window so the snapshot is stable between intervals;
// null on the server so there is no hydration mismatch
function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / TICK_MS) * TICK_MS,
    () => null
  );
}

function fmt(ms: number): string {
  if (ms <= 0) return "kicked off";
  const m = Math.floor(ms / 60000);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const mm = m % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${mm}m`;
  return `${mm}m`;
}

export default function Countdown({ to, prefix = "" }: { to: string; prefix?: string }) {
  const now = useNow();
  if (now === null) return <span className="text-muted">…</span>;
  const remaining = new Date(to).getTime() - now;
  return (
    <span className={remaining <= 60 * 60 * 1000 && remaining > 0 ? "text-gold" : ""}>
      {prefix}
      {fmt(remaining)}
    </span>
  );
}
