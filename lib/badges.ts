import mongoose from "mongoose";
import User from "@/models/User";
import Match from "@/models/Match";
import Prediction from "@/models/Prediction";
import Rivalry from "@/models/Rivalry";
import Debate from "@/models/Debate";
import DebateVote from "@/models/DebateVote";
import Ledger from "@/models/Ledger";
import UserBadge from "@/models/UserBadge";
import { BADGE_MAP, BADGE_BONUS_POINTS, PHASES, type Phase } from "@/lib/constants";
import { scoreMatchPrediction, matchPhase } from "@/lib/scoring";
import { toPredictionView } from "@/lib/views";

// awards a badge if not already earned. returns true when newly earned.
export async function awardBadge(userId: string, badgeKey: string): Promise<boolean> {
  const def = BADGE_MAP[badgeKey];
  if (!def) return false;
  try {
    await UserBadge.create({ user: userId, badgeKey });
  } catch {
    return false; // duplicate key — already earned
  }
  if (!def.shame) {
    await Ledger.create({
      user: userId,
      source: "badge",
      refId: badgeKey,
      points: BADGE_BONUS_POINTS,
      label: `badge unlocked: ${def.name}`,
      phase: "bonus",
    });
  }
  return true;
}

// full sweep across all users — cheap at gc scale, run after every settle
export async function evaluateBadges(): Promise<void> {
  const [users, finishedMatches, allPreds] = await Promise.all([
    User.find().lean(),
    Match.find({ status: "finished" }).sort({ kickoff: 1, matchNo: 1 }).lean(),
    Prediction.find().lean(),
  ]);

  const matchByNo = new Map(finishedMatches.map((m) => [m.matchNo, m]));
  const predsByUser = new Map<string, typeof allPreds>();
  for (const p of allPreds) {
    const key = p.user.toString();
    if (!predsByUser.has(key)) predsByUser.set(key, []);
    predsByUser.get(key)!.push(p);
  }

  // matchday-1 deadline for the early-bird badge
  const md1Matches = await Match.find({ stage: "group", matchday: 1 }).lean();
  const firstKickoff = Math.min(...md1Matches.map((m) => m.kickoff.getTime()));
  const earlyDeadline = firstKickoff - 24 * 60 * 60 * 1000;

  for (const user of users) {
    const uid = user._id.toString();
    const userPreds = predsByUser.get(uid) ?? [];

    // walk this user's predictions on finished matches in kickoff order
    const scored = userPreds
      .map((p) => {
        const m = matchByNo.get(p.matchNo);
        if (!m || !m.result) return null;
        return {
          kickoff: m.kickoff.getTime(),
          isBanker: p.isBanker,
          score: scoreMatchPrediction(toPredictionView(p), m.result, m.stage, m.home),
        };
      })
      .filter((x) => x !== null)
      .sort((a, b) => a.kickoff - b.kickoff);

    let exactStreak = 0;
    let resultStreak = 0;
    let bankerStreak = 0;
    let exactTotal = 0;
    let lockedIn = false;
    let heater = false;
    let armband = false;

    for (const s of scored) {
      if (s.score.tier === "exact") {
        exactTotal++;
        exactStreak++;
      } else {
        exactStreak = 0;
      }
      if (s.score.tier !== "miss") {
        resultStreak++;
      } else {
        resultStreak = 0;
      }
      if (s.isBanker) {
        bankerStreak = s.score.tier !== "miss" ? bankerStreak + 1 : 0;
        if (bankerStreak >= 3) armband = true;
      }
      if (exactStreak >= 3) lockedIn = true;
      if (resultStreak >= 5) heater = true;
    }

    if (lockedIn) await awardBadge(uid, "locked_in");
    if (heater) await awardBadge(uid, "heater");
    if (armband) await awardBadge(uid, "armband_merchant");
    if (exactTotal >= 10) await awardBadge(uid, "sniper");

    // first_in_gc: every md1 match predicted, all created 24h+ before the opener
    const md1Nos = new Set(md1Matches.map((m) => m.matchNo));
    const md1Preds = userPreds.filter((p) => md1Nos.has(p.matchNo));
    if (
      md1Preds.length === md1Nos.size &&
      md1Preds.every((p) => p.createdAt.getTime() <= earlyDeadline)
    ) {
      await awardBadge(uid, "first_in_gc");
    }

    // one_v_one: 5 rivalry wins
    const rivalryWins = await Rivalry.countDocuments({
      status: "settled",
      winner: user._id,
    });
    if (rivalryWins >= 5) await awardBadge(uid, "one_v_one");

    // ratio_king: 5 settled debates called right
    const settledDebates = await Debate.find({ status: "settled" }).lean();
    if (settledDebates.length > 0) {
      const votes = await DebateVote.find({ user: user._id }).lean();
      const voteByDebate = new Map(votes.map((v) => [v.debate.toString(), v.option]));
      const correct = settledDebates.filter(
        (d) => voteByDebate.get(d._id.toString()) === d.settledOption
      ).length;
      if (correct >= 5) await awardBadge(uid, "ratio_king");
    }
  }

  // cooked: when a phase fully wraps, lowest match-points haul that phase wears it
  const allMatches = await Match.find().lean();
  for (const phase of PHASES) {
    if (phase === "bonus") continue;
    const phaseMatches = allMatches.filter(
      (m) => matchPhase(m.stage, m.matchday) === (phase as Phase)
    );
    if (phaseMatches.length === 0) continue;
    if (!phaseMatches.every((m) => m.status === "finished")) continue;

    const entries = await Ledger.aggregate<{ _id: mongoose.Types.ObjectId; total: number }>([
      { $match: { source: "match", phase } },
      { $group: { _id: "$user", total: { $sum: "$points" } } },
    ]);
    if (entries.length === 0) continue;

    const totals = new Map(entries.map((e) => [e._id.toString(), e.total]));
    const sums = users.map((u) => ({
      uid: u._id.toString(),
      total: totals.get(u._id.toString()) ?? 0,
    }));
    const min = Math.min(...sums.map((s) => s.total));
    const max = Math.max(...sums.map((s) => s.total));
    if (min === max) continue; // dead level — nobody gets roasted
    for (const s of sums) {
      if (s.total === min) await awardBadge(s.uid, "cooked");
    }
  }
}
