"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import confetti from "canvas-confetti";
import type { MatchView, PredictionView } from "@/lib/views";
import {
  formatKickoffTime,
  getMatchLockTime,
  hasMatchLockOverride,
  isMatchLocked,
} from "@/lib/format";
import TeamBlock from "@/components/TeamBlock";
import Countdown from "@/components/Countdown";
import LockedPrediction from "@/components/LockedPrediction";
import { STAGE_INFO } from "@/lib/constants";
import { TIER_LABELS, type Tier } from "@/lib/scoring";

function Stepper({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        disabled={disabled || value >= 15}
        onClick={() => onChange(value + 1)}
        className="w-8 h-6 rounded-md bg-white/5 border border-white/10 text-muted hover:text-pitch hover:border-pitch/50 transition-colors disabled:opacity-30 text-sm leading-none"
        aria-label="goal up"
      >
        +
      </button>
      <span className="font-display font-bold text-2xl w-8 text-center tabular-nums">{value}</span>
      <button
        type="button"
        disabled={disabled || value <= 0}
        onClick={() => onChange(value - 1)}
        className="w-8 h-6 rounded-md bg-white/5 border border-white/10 text-muted hover:text-danger hover:border-danger/50 transition-colors disabled:opacity-30 text-sm leading-none"
        aria-label="goal down"
      >
        −
      </button>
    </div>
  );
}

export default function MatchCard({
  match,
  prediction,
  score,
}: {
  match: MatchView;
  prediction: PredictionView | null;
  // present when the match is finished and the user predicted: their earned points
  score: { tier: Tier; total: number } | null;
}) {
  const router = useRouter();
  const locked = isMatchLocked(match.matchNo, match.kickoff);
  const lockTime = getMatchLockTime(match.matchNo, match.kickoff).toISOString();
  const halftimeLock = hasMatchLockOverride(match.matchNo);
  const finished = match.status === "finished";
  const isKnockout = match.stage !== "group";

  const [home, setHome] = useState(prediction?.homeGoals ?? 0);
  const [away, setAway] = useState(prediction?.awayGoals ?? 0);
  const [koPick, setKoPick] = useState<"home" | "away" | undefined>(prediction?.koPick);
  const [banker, setBanker] = useState(prediction?.isBanker ?? false);
  const [state, setState] = useState<"idle" | "dirty" | "saving" | "saved" | "error">(
    "idle"
  );
  const [error, setError] = useState("");

  const needsKoPick = isKnockout && home === away;

  function touch() {
    setState("dirty");
    setError("");
  }

  async function save() {
    if (needsKoPick && !koPick) {
      setError("draw in a knockout — pick who goes through");
      setState("error");
      return;
    }
    setState("saving");
    const res = await fetch("/api/predictions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        matchNo: match.matchNo,
        homeGoals: home,
        awayGoals: away,
        koPick: needsKoPick ? koPick : undefined,
        isBanker: banker,
      }),
    });
    if (res.ok) {
      setState("saved");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "save failed. try again.");
      setState("error");
    }
  }

  const headline = match.group
    ? `group ${match.group}`
    : STAGE_INFO[match.stage].label.toLowerCase();

  return (
    <div
      className={`glass glass-hover p-4 ${banker && !finished ? "border-gold/40" : ""}`}
      id={`m${match.matchNo}`}
    >
      <div className="flex items-center justify-between text-xs text-muted mb-3">
        <span className="font-mono uppercase tracking-wider">
          {headline} · m{match.matchNo}
        </span>
        <span className="flex items-center gap-2">
          {finished ? (
            <span className="text-pitch font-semibold">full time</span>
          ) : locked ? (
            <span className="text-gold font-semibold">locked</span>
          ) : (
            <Countdown to={lockTime} prefix={halftimeLock ? "halftime lock in " : ""} />
          )}
          <span className="font-mono">{formatKickoffTime(match.kickoff)} IST</span>
        </span>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <TeamBlock team={match.homeTeam} slot={match.home} />

        {finished && match.result ? (
          <div className="text-center px-2">
            <div className="font-display font-bold text-3xl tabular-nums">
              {match.result.homeGoals}–{match.result.awayGoals}
            </div>
            {match.result.koWinner && match.result.homeGoals === match.result.awayGoals && (
              <div className="text-[11px] text-muted mt-0.5">{match.result.koWinner} advance</div>
            )}
          </div>
        ) : locked ? (
          <div className="text-center px-2">
            {prediction ? (
              <div className="font-display font-bold text-2xl tabular-nums text-muted">
                {prediction.homeGoals}–{prediction.awayGoals}
              </div>
            ) : (
              <div className="text-muted text-sm italic">no pred</div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 px-1">
            <Stepper
              value={home}
              onChange={(v) => {
                setHome(v);
                touch();
              }}
              disabled={locked}
            />
            <span className="text-muted font-display">:</span>
            <Stepper
              value={away}
              onChange={(v) => {
                setAway(v);
                touch();
              }}
              disabled={locked}
            />
          </div>
        )}

        <TeamBlock team={match.awayTeam} slot={match.away} align="right" />
      </div>

      {/* knockout advance pick — only when a draw is on the board */}
      {!locked && needsKoPick && (
        <div className="mt-3 flex items-center justify-center gap-2 text-sm">
          <span className="text-muted text-xs uppercase tracking-wider">who advances?</span>
          {(["home", "away"] as const).map((side) => {
            const team = side === "home" ? match.homeTeam : match.awayTeam;
            const label = team ? team.code : side;
            return (
              <button
                key={side}
                type="button"
                onClick={() => {
                  setKoPick(side);
                  touch();
                }}
                className={`px-3 py-1 rounded-full border text-xs font-semibold transition-colors ${
                  koPick === side
                    ? "bg-pitch text-background border-pitch"
                    : "border-white/15 text-muted hover:border-pitch/50"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {locked && !finished && <LockedPrediction match={match} prediction={prediction} />}

      {/* footer row: banker + save, or the receipt */}
      {finished ? (
        <div className="mt-3 flex items-center justify-between">
          <div className="text-sm">
            {prediction ? (
              <span className="text-muted">
                you said{" "}
                <span className="text-foreground font-semibold tabular-nums">
                  {prediction.homeGoals}–{prediction.awayGoals}
                </span>
                {prediction.isBanker && <span className="text-gold ml-1">(C)</span>}
              </span>
            ) : (
              <span className="text-muted italic">you sat this one out</span>
            )}
          </div>
          {score && (
            <button
              type="button"
              onClick={() => {
                if (score.tier === "exact") {
                  confetti({ particleCount: 90, spread: 75, origin: { y: 0.7 } });
                }
              }}
              className={`text-sm font-display font-bold px-2.5 py-1 rounded-md ${
                score.tier === "exact"
                  ? "bg-pitch/15 text-pitch"
                  : score.tier === "miss"
                    ? "bg-white/5 text-muted"
                    : "bg-gold/15 text-gold"
              }`}
              title={TIER_LABELS[score.tier]}
            >
              {score.tier === "miss" ? "0" : `+${score.total}`} pts
            </button>
          )}
          <Link
            href={`/matches/${match.matchNo}`}
            className="text-xs text-muted hover:text-pitch transition-colors"
          >
            receipts
          </Link>
        </div>
      ) : locked ? (
        <div className="mt-3 flex items-center justify-between text-xs text-muted">
          <span>
            {prediction?.isBanker && <span className="text-gold font-semibold mr-2">(C) banker</span>}
            predictions are in. no take-backs.
          </span>
          <Link href={`/matches/${match.matchNo}`} className="hover:text-pitch transition-colors">
            see everyone&apos;s picks
          </Link>
        </div>
      ) : (
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setBanker(!banker);
              touch();
            }}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md border transition-colors ${
              banker
                ? "border-gold bg-gold/15 text-gold font-semibold"
                : "border-white/15 text-muted hover:border-gold/50 hover:text-gold"
            }`}
            title="banker doubles this match's points — one per round"
          >
            <span className="font-display font-bold">C</span>
            {banker ? "banker on" : "banker"}
          </button>

          <div className="flex items-center gap-2">
            {error && <span className="text-danger text-xs">{error}</span>}
            {state === "saved" && <span className="text-pitch text-xs ticker-pop">saved</span>}
            <button
              type="button"
              onClick={save}
              disabled={state === "saving" || (state !== "dirty" && state !== "error" && prediction !== null)}
              className="text-sm font-semibold px-4 py-1.5 rounded-md bg-pitch text-background hover:bg-pitch-dim transition-colors disabled:opacity-40"
            >
              {state === "saving" ? "saving..." : prediction ? "update" : "lock it"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
