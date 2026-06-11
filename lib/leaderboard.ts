import User from "@/models/User";
import Match from "@/models/Match";
import Prediction from "@/models/Prediction";
import Ledger from "@/models/Ledger";
import UserBadge from "@/models/UserBadge";
import { PHASES, type Phase } from "@/lib/constants";
import { scoreMatchPrediction } from "@/lib/scoring";
import { toPredictionView } from "@/lib/views";

export interface LeaderboardRow {
  uid: string;
  username: string;
  displayName: string;
  avatarGradient: string;
  title: string;
  favoriteTeam: string;
  total: number;
  rank: number;
  movement: number; // +n climbed, -n dropped vs before the latest completed phase
  exactCount: number;
  predictedCount: number;
  bySource: Record<string, number>;
  sparkline: number[]; // match points per phase, PHASES order minus bonus
  badgeCount: number;
}

const MATCH_PHASES = PHASES.filter((p) => p !== "bonus") as Phase[];

export async function getLeaderboard(): Promise<LeaderboardRow[]> {
  const [users, entries, finishedMatches, preds, badges] = await Promise.all([
    User.find().lean(),
    Ledger.find().lean(),
    Match.find({ status: "finished" }).lean(),
    Prediction.find().lean(),
    UserBadge.find().lean(),
  ]);

  const matchByNo = new Map(finishedMatches.map((m) => [m.matchNo, m]));

  // latest phase that has produced match points — used for movement
  let latestPhase: Phase | null = null;
  for (const p of MATCH_PHASES) {
    if (entries.some((e) => e.source === "match" && e.phase === p)) latestPhase = p;
  }

  const rows = users.map((u) => {
    const uid = u._id.toString();
    const mine = entries.filter((e) => e.user.toString() === uid);
    const total = mine.reduce((sum, e) => sum + e.points, 0);

    const bySource: Record<string, number> = {};
    for (const e of mine) {
      bySource[e.source] = (bySource[e.source] ?? 0) + e.points;
    }

    const sparkline = MATCH_PHASES.map((p) =>
      mine
        .filter((e) => e.source === "match" && e.phase === p)
        .reduce((s, e) => s + e.points, 0)
    );

    const myPreds = preds.filter((p) => p.user.toString() === uid);
    let exactCount = 0;
    for (const p of myPreds) {
      const m = matchByNo.get(p.matchNo);
      if (!m || !m.result) continue;
      const s = scoreMatchPrediction(toPredictionView(p), m.result, m.stage, m.home);
      if (s.tier === "exact") exactCount++;
    }

    const prevTotal = latestPhase
      ? total -
        mine
          .filter((e) => e.source === "match" && e.phase === latestPhase)
          .reduce((s, e) => s + e.points, 0)
      : total;

    return {
      uid,
      username: u.username,
      displayName: u.displayName,
      avatarGradient: u.profile.avatarGradient,
      title: u.profile.title,
      favoriteTeam: u.profile.favoriteTeam,
      total,
      rank: 0,
      movement: 0,
      exactCount,
      predictedCount: myPreds.length,
      bySource,
      sparkline,
      badgeCount: badges.filter((b) => b.user.toString() === uid).length,
      prevTotal,
    };
  });

  const sorted = [...rows].sort(
    (a, b) => b.total - a.total || b.exactCount - a.exactCount || a.username.localeCompare(b.username)
  );
  const prevSorted = [...rows].sort((a, b) => b.prevTotal - a.prevTotal);
  const prevRank = new Map(prevSorted.map((r, i) => [r.uid, i + 1]));

  return sorted.map((r, i) => {
    const { prevTotal: _omit, ...rest } = r;
    void _omit;
    return {
      ...rest,
      rank: i + 1,
      movement: latestPhase ? (prevRank.get(r.uid) ?? i + 1) - (i + 1) : 0,
    };
  });
}