import { MATCH_POINTS, STAGE_INFO, type Stage, type Phase } from "@/lib/constants";

export type Tier = "exact" | "diff" | "result" | "miss";

export const TIER_LABELS: Record<Tier, string> = {
  exact: "exact score",
  diff: "right result + margin",
  result: "right result",
  miss: "cooked",
};

export interface PredictionInput {
  homeGoals: number;
  awayGoals: number;
  koPick?: "home" | "away";
  isBanker: boolean;
}

export interface ResultInput {
  homeGoals: number;
  awayGoals: number;
  koWinner?: string; // team code, knockout only
}

export interface MatchScore {
  tier: Tier;
  basePoints: number;
  koBonus: number;
  multiplier: number;
  total: number; // (base + koBonus) * multiplier, doubled if banker, rounded
}

function outcome(h: number, a: number): "H" | "A" | "D" {
  if (h > a) return "H";
  if (h < a) return "A";
  return "D";
}

// the side a prediction says will advance: leading side, or the explicit pick on a draw
export function predictedAdvanceSide(p: {
  homeGoals: number;
  awayGoals: number;
  koPick?: "home" | "away";
}): "home" | "away" | null {
  if (p.homeGoals > p.awayGoals) return "home";
  if (p.homeGoals < p.awayGoals) return "away";
  return p.koPick ?? null;
}

// the side that actually advanced, derived from the result
export function actualAdvanceSide(
  result: ResultInput,
  homeCode: string
): "home" | "away" | null {
  if (result.homeGoals > result.awayGoals) return "home";
  if (result.homeGoals < result.awayGoals) return "away";
  if (!result.koWinner) return null;
  return result.koWinner === homeCode ? "home" : "away";
}

export function scoreMatchPrediction(
  pred: PredictionInput,
  result: ResultInput,
  stage: Stage,
  homeCode: string
): MatchScore {
  const multiplier = STAGE_INFO[stage].multiplier;

  let tier: Tier = "miss";
  if (pred.homeGoals === result.homeGoals && pred.awayGoals === result.awayGoals) {
    tier = "exact";
  } else if (
    outcome(pred.homeGoals, pred.awayGoals) === outcome(result.homeGoals, result.awayGoals)
  ) {
    tier =
      pred.homeGoals - pred.awayGoals === result.homeGoals - result.awayGoals
        ? "diff"
        : "result";
  }

  const basePoints =
    tier === "exact"
      ? MATCH_POINTS.exact
      : tier === "diff"
        ? MATCH_POINTS.diff
        : tier === "result"
          ? MATCH_POINTS.result
          : 0;

  let koBonus = 0;
  if (stage !== "group") {
    const predicted = predictedAdvanceSide(pred);
    const actual = actualAdvanceSide(result, homeCode);
    if (predicted && actual && predicted === actual) {
      koBonus = MATCH_POINTS.koAdvanceBonus;
    }
  }

  let total = Math.round((basePoints + koBonus) * multiplier);
  if (pred.isBanker) total *= 2;

  return { tier, basePoints, koBonus, multiplier, total };
}

// ledger phase for a match — group games bucket by matchday, knockouts by stage
export function matchPhase(stage: Stage, matchday?: number): Phase {
  if (stage === "group") return `md${matchday ?? 1}` as Phase;
  return stage;
}

// banker scope == phase string; one armband per scope per user
export function bankerScope(stage: Stage, matchday?: number): string {
  return matchPhase(stage, matchday);
}

// ---------- group standings (for auto-filling A1/A2 bracket slots) ----------

export interface TableRow {
  code: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
}

export function computeGroupTable(
  teamCodes: string[],
  finished: { home: string; away: string; homeGoals: number; awayGoals: number }[]
): TableRow[] {
  const rows = new Map<string, TableRow>(
    teamCodes.map((code) => [
      code,
      { code, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 },
    ])
  );

  for (const m of finished) {
    const h = rows.get(m.home);
    const a = rows.get(m.away);
    if (!h || !a) continue;
    h.played++;
    a.played++;
    h.gf += m.homeGoals;
    h.ga += m.awayGoals;
    a.gf += m.awayGoals;
    a.ga += m.homeGoals;
    if (m.homeGoals > m.awayGoals) {
      h.won++;
      a.lost++;
      h.points += 3;
    } else if (m.homeGoals < m.awayGoals) {
      a.won++;
      h.lost++;
      a.points += 3;
    } else {
      h.drawn++;
      a.drawn++;
      h.points++;
      a.points++;
    }
  }

  for (const r of rows.values()) r.gd = r.gf - r.ga;

  // points, then gd, then goals scored, then code — head-to-head edge cases are the
  // commissioner's problem (admin can override any bracket slot)
  return [...rows.values()].sort(
    (x, y) =>
      y.points - x.points || y.gd - x.gd || y.gf - x.gf || x.code.localeCompare(y.code)
  );
}
