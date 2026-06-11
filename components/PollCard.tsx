"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Countdown from "@/components/Countdown";
import { isLocked } from "@/lib/format";

export interface PollView {
  id: string;
  kind: "challenge" | "debate";
  title: string;
  context: string;
  options: string[];
  points: number;
  locksAt: string; // ISO
  status: "open" | "settled";
  correctOption: number | null;
  myOption: number | null;
  // revealed after lock: votes per option and who said what
  counts: number[] | null;
  voters: { option: number; name: string }[] | null;
}

export default function PollCard({ poll }: { poll: PollView }) {
  const router = useRouter();
  const locked = poll.status === "settled" || isLocked(poll.locksAt);
  const [picked, setPicked] = useState<number | null>(poll.myOption);
  const [state, setState] = useState<"idle" | "saving" | "error">("idle");
  const [error, setError] = useState("");

  const accentText = poll.kind === "debate" ? "text-vio" : "text-[#22d3ee]";
  const accentBorder = poll.kind === "debate" ? "border-vio" : "border-[#22d3ee]";
  const accentBg = poll.kind === "debate" ? "bg-vio/10" : "bg-[#22d3ee]/10";

  async function vote(option: number) {
    if (locked) return;
    const prev = picked;
    setPicked(option);
    setState("saving");
    setError("");
    const url =
      poll.kind === "challenge"
        ? `/api/challenges/${poll.id}/answer`
        : `/api/debates/${poll.id}/vote`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ option }),
    });
    if (res.ok) {
      setState("idle");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setPicked(prev);
      setError(data.error ?? "vote failed");
      setState("error");
    }
  }

  const totalVotes = poll.counts ? poll.counts.reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="glass glass-hover p-5">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className="font-display font-bold text-lg leading-snug">{poll.title}</h3>
        <span className={`shrink-0 text-xs font-mono px-2 py-1 rounded-md bg-white/5 ${accentText}`}>
          +{poll.points}
        </span>
      </div>
      {poll.context && <p className="text-sm text-muted mb-3">{poll.context}</p>}

      <div className="space-y-2 mt-3">
        {poll.options.map((opt, i) => {
          const isMine = picked === i;
          const isCorrect = poll.correctOption === i;
          const count = poll.counts?.[i] ?? 0;
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const names =
            poll.voters
              ?.filter((v) => v.option === i)
              .map((v) => v.name)
              .join(", ") ?? "";

          if (locked) {
            return (
              <div
                key={i}
                className={`relative overflow-hidden rounded-lg border px-3 py-2.5 ${
                  isCorrect
                    ? "border-pitch/60"
                    : isMine
                      ? "border-white/25"
                      : "border-white/8"
                }`}
                title={names}
              >
                <div
                  className={`absolute inset-y-0 left-0 ${isCorrect ? "bg-pitch/15" : "bg-white/5"}`}
                  style={{ width: `${pct}%` }}
                />
                <div className="relative flex items-center justify-between gap-2 text-sm">
                  <span className={isCorrect ? "text-pitch font-semibold" : ""}>
                    {opt}
                    {isMine && <span className="text-muted text-xs ml-2">(your call)</span>}
                    {isCorrect && poll.status === "settled" && (
                      <span className="text-xs ml-2 font-mono">✓ correct</span>
                    )}
                  </span>
                  <span className="text-xs text-muted font-mono shrink-0">
                    {count} · {pct}%
                  </span>
                </div>
                {names && (
                  <div className="relative text-[11px] text-muted mt-1 truncate">{names}</div>
                )}
              </div>
            );
          }

          return (
            <button
              key={i}
              type="button"
              onClick={() => vote(i)}
              disabled={state === "saving"}
              className={`w-full text-left rounded-lg border px-3 py-2.5 text-sm transition-colors disabled:opacity-60 ${
                isMine
                  ? `${accentBorder} ${accentBg} font-semibold`
                  : "border-white/10 hover:border-white/30"
              }`}
            >
              {opt}
              {isMine && <span className={`text-xs ml-2 ${accentText}`}>locked</span>}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-3 text-xs text-muted">
        <span>
          {poll.status === "settled" ? (
            <span className="text-pitch">settled</span>
          ) : locked ? (
            "locked — awaiting verdict"
          ) : (
            <Countdown to={poll.locksAt} prefix="locks in " />
          )}
        </span>
        {error && <span className="text-danger">{error}</span>}
      </div>
    </div>
  );
}
