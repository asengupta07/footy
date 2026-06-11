import Link from "next/link";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Match from "@/models/Match";
import Team from "@/models/Team";
import Prediction from "@/models/Prediction";
import Challenge from "@/models/Challenge";
import ChallengeEntry from "@/models/ChallengeEntry";
import Debate from "@/models/Debate";
import DebateVote from "@/models/DebateVote";
import Rivalry from "@/models/Rivalry";
import Ledger from "@/models/Ledger";
import Avatar from "@/components/Avatar";
import Countdown from "@/components/Countdown";
import TeamBlock from "@/components/TeamBlock";
import { getLeaderboard } from "@/lib/leaderboard";
import { scoreMatchPrediction } from "@/lib/scoring";
import { buildTeamMap, toPredictionView } from "@/lib/views";
import { formatKickoff, getMatchLockTime, isMatchLocked } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = (await getSession())!;
  await dbConnect();

  const [matches, teams, myPreds, leaderboard, openChallenges, myChallengeEntries, openDebates, myVotes, incomingBeef, myLedger] =
    await Promise.all([
      Match.find().sort({ kickoff: 1 }).lean(),
      Team.find().lean(),
      Prediction.find({ user: session.uid }).lean(),
      getLeaderboard(),
      Challenge.find({ status: "open", locksAt: { $gt: new Date() } }).lean(),
      ChallengeEntry.find({ user: session.uid }).lean(),
      Debate.find({ status: "open", locksAt: { $gt: new Date() } }).lean(),
      DebateVote.find({ user: session.uid }).lean(),
      Rivalry.find({ opponent: session.uid, status: "pending" }).lean(),
      Ledger.find({ user: session.uid }).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

  const teamMap = buildTeamMap(teams);
  const me = leaderboard.find((r) => r.uid === session.uid);
  const predByMatch = new Map(myPreds.map((p) => [p.matchNo, p]));

  const needPick = matches
    .filter((m) => !isMatchLocked(m.matchNo, m.kickoff) && !predByMatch.has(m.matchNo))
    .slice(0, 4);
  const nextLocked = matches.filter(
    (m) => !isMatchLocked(m.matchNo, m.kickoff) && predByMatch.has(m.matchNo)
  ).length;

  // current run of correct results, newest backwards
  const finished = matches
    .filter((m) => m.status === "finished" && m.result)
    .sort((a, b) => b.kickoff.getTime() - a.kickoff.getTime());
  let streak = 0;
  for (const m of finished) {
    const p = predByMatch.get(m.matchNo);
    if (!p) break;
    const s = scoreMatchPrediction(toPredictionView(p), m.result!, m.stage, m.home);
    if (s.tier === "miss") break;
    streak++;
  }

  const answeredChallenges = new Set(myChallengeEntries.map((e) => e.challenge.toString()));
  const unansweredChallenges = openChallenges.filter(
    (c) => !answeredChallenges.has(c._id.toString())
  ).length;
  const votedDebates = new Set(myVotes.map((v) => v.debate.toString()));
  const unvotedDebates = openDebates.filter((d) => !votedDebates.has(d._id.toString())).length;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">
            yo, <span className="text-grad-pitch">{session.displayName}</span>
          </h1>
          <p className="text-muted text-sm mt-1">
            {me && me.rank === 1
              ? "top of the table. everyone hates you."
              : streak >= 3
                ? `${streak} correct in a row. you are on one.`
                : "the table waits for no one. lock your picks."}
          </p>
        </div>
        <div className="flex gap-3">
          <div className="glass px-5 py-3 text-center">
            <div className="font-display font-bold text-2xl text-pitch tabular-nums">
              {me?.total ?? 0}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-muted">points</div>
          </div>
          <div className="glass px-5 py-3 text-center">
            <div className="font-display font-bold text-2xl tabular-nums">
              {me?.rank ? `#${me.rank}` : "—"}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-muted">rank</div>
          </div>
          <div className="glass px-5 py-3 text-center">
            <div className="font-display font-bold text-2xl text-gold tabular-nums">{streak}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted">streak</div>
          </div>
        </div>
      </div>

      {(unansweredChallenges > 0 || unvotedDebates > 0 || incomingBeef.length > 0) && (
        <div className="flex flex-wrap gap-3">
          {incomingBeef.length > 0 && (
            <Link
              href="/rivalries"
              className="glass glass-hover px-4 py-2.5 text-sm border-danger/40"
            >
              <span className="text-danger font-semibold">{incomingBeef.length}</span> callout
              {incomingBeef.length > 1 ? "s" : ""} waiting. answer or duck.
            </Link>
          )}
          {unansweredChallenges > 0 && (
            <Link href="/challenges" className="glass glass-hover px-4 py-2.5 text-sm">
              <span className="text-[#22d3ee] font-semibold">{unansweredChallenges}</span>{" "}
              challenge{unansweredChallenges > 1 ? "s" : ""} you have not touched
            </Link>
          )}
          {unvotedDebates > 0 && (
            <Link href="/debates" className="glass glass-hover px-4 py-2.5 text-sm">
              <span className="text-vio font-semibold">{unvotedDebates}</span> debate
              {unvotedDebates > 1 ? "s" : ""} missing your take
            </Link>
          )}
        </div>
      )}

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl font-bold">needs your call</h2>
          <Link href="/predictions" className="text-xs text-muted hover:text-pitch transition-colors">
            all predictions →
          </Link>
        </div>
        {needPick.length === 0 ? (
          <div className="glass p-8 text-center text-muted text-sm">
            every upcoming match predicted ({nextLocked} locked in). actual aura.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {needPick.map((m) => (
              <Link
                key={m.matchNo}
                href={`/predictions#m${m.matchNo}`}
                className="glass glass-hover p-4 block"
              >
                <div className="flex items-center justify-between text-xs text-muted font-mono mb-2">
                  <span>
                    {m.group ? `group ${m.group}` : m.stage} · m{m.matchNo}
                  </span>
                  <Countdown to={getMatchLockTime(m.matchNo, m.kickoff).toISOString()} />
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <TeamBlock team={teamMap[m.home] ?? null} slot={m.home} />
                  <span className="text-muted text-sm">vs</span>
                  <TeamBlock team={teamMap[m.away] ?? null} slot={m.away} align="right" />
                </div>
                <div className="text-[11px] text-muted font-mono mt-2">
                  {formatKickoff(m.kickoff)} IST
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xl font-bold">top of the table</h2>
            <Link href="/leaderboard" className="text-xs text-muted hover:text-pitch transition-colors">
              full table →
            </Link>
          </div>
          <div className="glass divide-y divide-white/5">
            {leaderboard.slice(0, 5).map((r) => (
              <Link
                key={r.uid}
                href={`/profile/${r.username}`}
                className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`font-display font-bold w-5 text-center ${
                      r.rank === 1 ? "text-gold" : "text-muted"
                    }`}
                  >
                    {r.rank}
                  </span>
                  <Avatar name={r.displayName} gradientId={r.avatarGradient} size={28} />
                  <span className="text-sm font-semibold truncate">
                    {r.displayName}
                    {r.uid === session.uid && (
                      <span className="text-muted font-normal text-xs"> (you)</span>
                    )}
                  </span>
                </span>
                <span className="font-display font-bold tabular-nums">{r.total}</span>
              </Link>
            ))}
            {leaderboard.length === 0 && (
              <div className="px-4 py-8 text-center text-muted text-sm">nobody here yet.</div>
            )}
          </div>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold mb-3">your latest receipts</h2>
          {myLedger.length === 0 ? (
            <div className="glass p-8 text-center text-muted text-sm">
              nothing yet. points hit this feed the second results drop.
            </div>
          ) : (
            <div className="glass divide-y divide-white/5">
              {myLedger.map((e) => (
                <div
                  key={e._id.toString()}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-muted min-w-0 truncate">{e.label}</span>
                  <span
                    className={`font-display font-bold tabular-nums shrink-0 ${
                      e.points >= 0 ? "text-pitch" : "text-danger"
                    }`}
                  >
                    {e.points >= 0 ? `+${e.points}` : e.points}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
