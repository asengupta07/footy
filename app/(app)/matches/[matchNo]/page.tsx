import { notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Match from "@/models/Match";
import Team from "@/models/Team";
import Prediction from "@/models/Prediction";
import User from "@/models/User";
import Rivalry from "@/models/Rivalry";
import Avatar from "@/components/Avatar";
import TeamBlock from "@/components/TeamBlock";
import Countdown from "@/components/Countdown";
import { buildTeamMap, toPredictionView } from "@/lib/views";
import { scoreMatchPrediction, TIER_LABELS } from "@/lib/scoring";
import { STAGE_INFO } from "@/lib/constants";
import {
  formatKickoff,
  getMatchLockTime,
  hasMatchLockOverride,
  isMatchLocked,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ matchNo: string }>;
}) {
  const { matchNo: matchNoParam } = await params;
  const matchNo = Number(matchNoParam);
  if (!Number.isInteger(matchNo)) notFound();

  const session = (await getSession())!;
  await dbConnect();

  const match = await Match.findOne({ matchNo }).lean();
  if (!match) notFound();

  const [teams, preds, users, rivalries] = await Promise.all([
    Team.find().lean(),
    Prediction.find({ matchNo }).lean(),
    User.find().lean(),
    Rivalry.find({ matchNo, status: { $in: ["accepted", "settled"] } }).lean(),
  ]);

  const teamMap = buildTeamMap(teams);
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));
  const locked = isMatchLocked(match.matchNo, match.kickoff);
  const lockTime = getMatchLockTime(match.matchNo, match.kickoff).toISOString();
  const halftimeLock = hasMatchLockOverride(match.matchNo);
  const finished = match.status === "finished";

  const rows = locked
    ? preds
        .map((p) => {
          const u = userMap.get(p.user.toString());
          if (!u) return null;
          const score =
            finished && match.result
              ? scoreMatchPrediction(toPredictionView(p), match.result, match.stage, match.home)
              : null;
          return { pred: p, user: u, score };
        })
        .filter((r) => r !== null)
        .sort((a, b) => (b.score?.total ?? 0) - (a.score?.total ?? 0))
    : [];

  const headline = match.group
    ? `Group ${match.group} · Matchday ${match.matchday}`
    : STAGE_INFO[match.stage].label;

  return (
    <div className="max-w-3xl mx-auto">
      <Link href="/predictions" className="text-xs text-muted hover:text-pitch transition-colors">
        ← back to predictions
      </Link>

      <div className="glass p-6 mt-3">
        <div className="flex items-center justify-between text-xs text-muted font-mono uppercase tracking-wider mb-4">
          <span>
            {headline} · m{match.matchNo}
          </span>
          <span>
            {STAGE_INFO[match.stage].multiplier}x points · {formatKickoff(match.kickoff)} IST
          </span>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <TeamBlock team={teamMap[match.home] ?? null} slot={match.home} />
          <div className="text-center">
            {finished && match.result ? (
              <>
                <div className="font-display font-bold text-5xl tabular-nums">
                  {match.result.homeGoals}–{match.result.awayGoals}
                </div>
                {match.result.koWinner &&
                  match.result.homeGoals === match.result.awayGoals && (
                    <div className="text-xs text-muted mt-1">
                      {match.result.koWinner} advance on pens
                    </div>
                  )}
              </>
            ) : (
              <div className="text-sm text-muted">
                {locked ? (
                  "in play / awaiting result"
                ) : (
                  <Countdown
                    to={lockTime}
                    prefix={halftimeLock ? "halftime lock in " : "kicks off in "}
                  />
                )}
              </div>
            )}
          </div>
          <TeamBlock team={teamMap[match.away] ?? null} slot={match.away} align="right" />
        </div>
      </div>

      {rivalries.length > 0 && (
        <div className="glass p-4 mt-4 border-danger/30">
          <h2 className="text-xs uppercase tracking-[0.2em] text-danger font-mono mb-2">
            beef on this match
          </h2>
          <ul className="space-y-1 text-sm">
            {rivalries.map((r) => {
              const c = userMap.get(r.challenger.toString());
              const o = userMap.get(r.opponent.toString());
              if (!c || !o) return null;
              const winner = r.winner ? userMap.get(r.winner.toString()) : null;
              return (
                <li key={r._id.toString()} className="text-muted">
                  <span className="text-foreground font-semibold">{c.displayName}</span> vs{" "}
                  <span className="text-foreground font-semibold">{o.displayName}</span> — {r.stake}{" "}
                  pts on the line
                  {r.status === "settled" &&
                    (winner ? (
                      <span className="text-gold"> · {winner.displayName} took the bag</span>
                    ) : (
                      <span> · dead even, stake returned</span>
                    ))}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-6">
        <h2 className="font-display text-xl font-bold mb-3">
          {locked ? "the gc's calls" : "predictions"}
        </h2>
        {!locked ? (
          <div className="glass p-8 text-center text-muted text-sm">
            picks stay sealed until betting closes. no copying homework.
          </div>
        ) : rows.length === 0 ? (
          <div className="glass p-8 text-center text-muted text-sm">
            nobody predicted this one. scenes.
          </div>
        ) : (
          <div className="space-y-2">
            {rows.map(({ pred, user, score }) => (
              <div
                key={pred._id.toString()}
                className="glass px-4 py-3 flex items-center justify-between gap-3"
              >
                <Link
                  href={`/profile/${user.username}`}
                  className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity"
                >
                  <Avatar name={user.displayName} gradientId={user.profile.avatarGradient} size={34} />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">
                      {user.displayName}
                      {user._id.toString() === session.uid && (
                        <span className="text-muted font-normal"> (you)</span>
                      )}
                    </div>
                    <div className="text-[11px] text-muted">@{user.username}</div>
                  </div>
                </Link>
                <div className="flex items-center gap-3">
                  <span className="font-display font-bold text-xl tabular-nums">
                    {pred.homeGoals}–{pred.awayGoals}
                  </span>
                  {pred.isBanker && (
                    <span className="text-gold font-display font-bold text-sm" title="banker">
                      (C)
                    </span>
                  )}
                  {pred.koPick && pred.homeGoals === pred.awayGoals && (
                    <span className="text-[11px] text-muted">
                      {pred.koPick === "home" ? match.home : match.away} thru
                    </span>
                  )}
                  {score && (
                    <span
                      className={`text-sm font-display font-bold px-2 py-0.5 rounded ${
                        score.tier === "exact"
                          ? "bg-pitch/15 text-pitch"
                          : score.tier === "miss"
                            ? "bg-white/5 text-muted"
                            : "bg-gold/15 text-gold"
                      }`}
                      title={TIER_LABELS[score.tier]}
                    >
                      +{score.total}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
