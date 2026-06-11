import { MATCH_LOCK_OVERRIDES } from "@/lib/constants";

// every kickoff is stored UTC and rendered in IST for the whole gc
const IST = "Asia/Kolkata";

export function formatKickoff(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function formatKickoffDay(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
}

export function formatKickoffTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function isLocked(kickoff: Date | string): boolean {
  const d = typeof kickoff === "string" ? new Date(kickoff) : kickoff;
  return Date.now() >= d.getTime();
}

export function getMatchLockTime(matchNo: number, kickoff: Date | string): Date {
  const override = MATCH_LOCK_OVERRIDES[matchNo];
  return override ? new Date(override) : new Date(kickoff);
}

export function hasMatchLockOverride(matchNo: number): boolean {
  return MATCH_LOCK_OVERRIDES[matchNo] !== undefined;
}

export function isMatchLocked(
  matchNo: number,
  kickoff: Date | string,
  now = Date.now()
): boolean {
  return now >= getMatchLockTime(matchNo, kickoff).getTime();
}

// "A1" -> "Winner Group A", "W73" -> "Winner M73", "3-ABCDF" -> "3rd of A/B/C/D/F"
export function slotLabel(slot: string): string {
  if (/^[A-L]1$/.test(slot)) return `Group ${slot[0]} winner`;
  if (/^[A-L]2$/.test(slot)) return `Group ${slot[0]} runner-up`;
  if (/^W\d+$/.test(slot)) return `Winner M${slot.slice(1)}`;
  if (/^L\d+$/.test(slot)) return `Loser M${slot.slice(1)}`;
  if (/^3-[A-L]+$/.test(slot)) return `3rd place (${slot.slice(2).split("").join("/")})`;
  return slot;
}

export function isTeamCode(value: string): boolean {
  return /^[A-Z]{3}$/.test(value);
}
