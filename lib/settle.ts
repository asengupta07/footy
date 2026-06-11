import Match, { type IMatch } from "@/models/Match";
import Prediction from "@/models/Prediction";
import User from "@/models/User";
import Rivalry from "@/models/Rivalry";
import Ledger from "@/models/Ledger";
import {
  scoreMatchPrediction,
  actualAdvanceSide,
  computeGroupTable,
  matchPhase,
  TIER_LABELS,
} from "@/lib/scoring";
import { toPredictionView } from "@/lib/views";
import { evaluateBadges } from "@/lib/badges";

export interface ResultPayload {
  homeGoals: number;
  awayGoals: number;
  koWinner?: string;
}

// the whole pipeline: store result -> propagate bracket -> rescore predictions ->
// settle rivalries -> sweep badges. idempotent: re-settling a corrected score
// wipes and rebuilds every ledger entry tied to this match.
export async function settleMatch(matchNo: number, result: ResultPayload): Promise<void> {
  const match = await Match.findOne({ matchNo });
  if (!match) throw new Error(`match ${matchNo} not found`);

  const isKnockout = match.stage !== "group";
  if (isKnockout && result.homeGoals === result.awayGoals && !result.koWinner) {
    throw new Error("knockout draw — koWinner (team code) required");
  }
  if (
    isKnockout &&
    result.koWinner &&
    result.koWinner !== match.home &&
    result.koWinner !== match.away
  ) {
    throw new Error("koWinner must be one of the two sides");
  }

  match.result = {
    homeGoals: result.homeGoals,
    awayGoals: result.awayGoals,
    koWinner: isKnockout && result.homeGoals === result.awayGoals ? result.koWinner : undefined,
  };
  match.status = "finished";
  await match.save();

  await propagateBracket(match);
  await rescoreMatch(match);
  await settleRivalries(match);
  await evaluateBadges();
}

// fill dependent bracket slots. only touches matches that haven't finished,
// so a late correction can't silently rewrite history.
async function propagateBracket(match: IMatch): Promise<void> {
  if (!match.result) return;

  if (match.stage !== "group") {
    const side = actualAdvanceSide(match.result, match.home);
    if (!side) return;
    const winner = side === "home" ? match.home : match.away;
    const loser = side === "home" ? match.away : match.home;
    await Match.updateMany(
      { homeSlot: `W${match.matchNo}`, status: "scheduled" },
      { $set: { home: winner } }
    );
    await Match.updateMany(
      { awaySlot: `W${match.matchNo}`, status: "scheduled" },
      { $set: { away: winner } }
    );
    await Match.updateMany(
      { homeSlot: `L${match.matchNo}`, status: "scheduled" },
      { $set: { home: loser } }
    );
    await Match.updateMany(
      { awaySlot: `L${match.matchNo}`, status: "scheduled" },
      { $set: { away: loser } }
    );
    return;
  }

  // group game: once all six are done, push winner + runner-up into the R32 slots
  const group = match.group!;
  const groupMatches = await Match.find({ stage: "group", group }).lean();
  if (!groupMatches.every((m) => m.status === "finished" && m.result)) return;

  const codes = [...new Set(groupMatches.flatMap((m) => [m.home, m.away]))];
  const table = computeGroupTable(
    codes,
    groupMatches.map((m) => ({
      home: m.home,
      away: m.away,
      homeGoals: m.result!.homeGoals,
      awayGoals: m.result!.awayGoals,
    }))
  );

  const placements: [string, string][] = [
    [`${group}1`, table[0].code],
    [`${group}2`, table[1].code],
  ];
  for (const [slot, code] of placements) {
    await Match.updateMany(
      { homeSlot: slot, status: "scheduled" },
      { $set: { home: code } }
    );
    await Match.updateMany(
      { awaySlot: slot, status: "scheduled" },
      { $set: { away: code } }
    );
  }
}

async function rescoreMatch(match: IMatch): Promise<void> {
  if (!match.result) return;
  const refId = String(match.matchNo);
  await Ledger.deleteMany({ source: "match", refId });

  const preds = await Prediction.find({ matchNo: match.matchNo }).lean();
  const phase = matchPhase(match.stage, match.matchday);

  const entries = [];
  for (const p of preds) {
    const score = scoreMatchPrediction(toPredictionView(p), match.result, match.stage, match.home);
    if (score.total <= 0) continue;
    const bits = [TIER_LABELS[score.tier]];
    if (score.koBonus > 0) bits.push("advance call");
    if (p.isBanker) bits.push("banker x2");
    entries.push({
      user: p.user,
      source: "match" as const,
      refId,
      points: score.total,
      label: `m${match.matchNo} ${match.home} ${match.result.homeGoals}-${match.result.awayGoals} ${match.away} — ${bits.join(", ")}`,
      phase,
    });
  }
  if (entries.length > 0) await Ledger.insertMany(entries);
}

async function settleRivalries(match: IMatch): Promise<void> {
  if (!match.result) return;

  // never-accepted beef dies at kickoff
  await Rivalry.updateMany(
    { matchNo: match.matchNo, status: "pending" },
    { $set: { status: "void" } }
  );

  const rivalries = await Rivalry.find({
    matchNo: match.matchNo,
    status: { $in: ["accepted", "settled"] },
  });

  for (const r of rivalries) {
    await Ledger.deleteMany({ source: "rivalry", refId: r._id.toString() });

    const [cp, op] = await Promise.all([
      Prediction.findOne({ user: r.challenger, matchNo: match.matchNo }).lean(),
      Prediction.findOne({ user: r.opponent, matchNo: match.matchNo }).lean(),
    ]);
    // rivalry points ignore the banker double — raw prediction quality only
    const cScore = cp
      ? scoreMatchPrediction(
          { ...toPredictionView(cp), isBanker: false },
          match.result,
          match.stage,
          match.home
        ).total
      : 0;
    const oScore = op
      ? scoreMatchPrediction(
          { ...toPredictionView(op), isBanker: false },
          match.result,
          match.stage,
          match.home
        ).total
      : 0;

    let winner: typeof r.challenger | null = null;
    let loser: typeof r.challenger | null = null;
    if (cScore > oScore) {
      winner = r.challenger;
      loser = r.opponent;
    } else if (oScore > cScore) {
      winner = r.opponent;
      loser = r.challenger;
    }

    r.status = "settled";
    r.winner = winner;
    await r.save();

    if (winner && loser) {
      const [wUser, lUser] = await Promise.all([
        User.findById(winner).lean(),
        User.findById(loser).lean(),
      ]);
      await Ledger.insertMany([
        {
          user: winner,
          source: "rivalry",
          refId: r._id.toString(),
          points: r.stake,
          label: `won the beef vs ${lUser?.displayName ?? "?"} on m${match.matchNo}`,
          phase: "bonus",
        },
        {
          user: loser,
          source: "rivalry",
          refId: r._id.toString(),
          points: -r.stake,
          label: `lost the beef vs ${wUser?.displayName ?? "?"} on m${match.matchNo}`,
          phase: "bonus",
        },
      ]);
    }
  }
}
