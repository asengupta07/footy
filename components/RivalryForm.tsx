"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RIVALRY_STAKES } from "@/lib/constants";

export default function RivalryForm({
  players,
  matches,
}: {
  players: { username: string; displayName: string }[];
  matches: { matchNo: number; label: string }[];
}) {
  const router = useRouter();
  const [opponent, setOpponent] = useState("");
  const [matchNo, setMatchNo] = useState("");
  const [stake, setStake] = useState<number>(10);
  const [trashTalk, setTrashTalk] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("saving");
    setError("");
    const res = await fetch("/api/rivalries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opponent, matchNo: Number(matchNo), stake, trashTalk }),
    });
    if (res.ok) {
      setState("saved");
      setOpponent("");
      setMatchNo("");
      setTrashTalk("");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "failed to throw down");
      setState("error");
    }
  }

  const selectCls =
    "w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 outline-none focus:border-danger/60 transition-colors text-sm [&>option]:bg-surface";

  return (
    <form onSubmit={submit} className="glass p-5 border-danger/25 space-y-4">
      <h2 className="font-display font-bold text-lg">start beef</h2>
      <p className="text-xs text-muted -mt-2">
        call out a friend on one match. higher prediction score takes the stake off the loser.
        banker doubling does not count here — raw football knowledge only.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">
            the victim
          </label>
          <select
            value={opponent}
            onChange={(e) => setOpponent(e.target.value)}
            required
            className={selectCls}
          >
            <option value="">pick your opp</option>
            {players.map((p) => (
              <option key={p.username} value={p.username}>
                {p.displayName} (@{p.username})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">
            the match
          </label>
          <select
            value={matchNo}
            onChange={(e) => setMatchNo(e.target.value)}
            required
            className={selectCls}
          >
            <option value="">pick the battleground</option>
            {matches.map((m) => (
              <option key={m.matchNo} value={m.matchNo}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">stake</label>
        <div className="flex gap-2">
          {RIVALRY_STAKES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStake(s)}
              className={`px-3.5 py-1.5 rounded-full border text-sm font-semibold transition-colors ${
                stake === s
                  ? "bg-danger text-background border-danger"
                  : "border-white/15 text-muted hover:border-danger/50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">
          trash talk <span className="normal-case">(optional, will be screenshotted)</span>
        </label>
        <input
          value={trashTalk}
          onChange={(e) => setTrashTalk(e.target.value)}
          maxLength={140}
          className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 outline-none focus:border-danger/60 transition-colors text-sm"
          placeholder="speak your truth"
        />
      </div>

      <div className="flex items-center justify-end gap-3">
        {error && <span className="text-danger text-sm">{error}</span>}
        {state === "saved" && <span className="text-pitch text-sm ticker-pop">beef served</span>}
        <button
          type="submit"
          disabled={state === "saving"}
          className="rounded-lg bg-danger text-background font-display font-bold px-5 py-2.5 hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {state === "saving" ? "serving..." : "throw down"}
        </button>
      </div>
    </form>
  );
}
