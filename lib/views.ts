import type { ITeam } from "@/models/Team";
import type { IMatch } from "@/models/Match";
import type { IPrediction } from "@/models/Prediction";
import type { Stage } from "@/lib/constants";

// plain serializable shapes passed from server components into client components

export interface TeamLite {
  code: string;
  name: string;
  flag: string;
  group: string;
}

export interface MatchView {
  matchNo: number;
  stage: Stage;
  group?: string;
  matchday?: number;
  kickoff: string; // ISO
  home: string; // resolved team code or slot string
  away: string;
  homeTeam: TeamLite | null;
  awayTeam: TeamLite | null;
  status: "scheduled" | "finished";
  result: { homeGoals: number; awayGoals: number; koWinner?: string } | null;
}

export interface PredictionView {
  homeGoals: number;
  awayGoals: number;
  koPick?: "home" | "away";
  isBanker: boolean;
}

export function buildTeamMap(teams: ITeam[]): Record<string, TeamLite> {
  const map: Record<string, TeamLite> = {};
  for (const t of teams) {
    map[t.code] = { code: t.code, name: t.name, flag: t.flag, group: t.group };
  }
  return map;
}

export function toMatchView(m: IMatch, teamMap: Record<string, TeamLite>): MatchView {
  return {
    matchNo: m.matchNo,
    stage: m.stage,
    group: m.group,
    matchday: m.matchday,
    kickoff: m.kickoff.toISOString(),
    home: m.home,
    away: m.away,
    homeTeam: teamMap[m.home] ?? null,
    awayTeam: teamMap[m.away] ?? null,
    status: m.status,
    result: m.result
      ? {
          homeGoals: m.result.homeGoals,
          awayGoals: m.result.awayGoals,
          koWinner: m.result.koWinner,
        }
      : null,
  };
}

export function toPredictionView(p: IPrediction): PredictionView {
  return {
    homeGoals: p.homeGoals,
    awayGoals: p.awayGoals,
    koPick: p.koPick,
    isBanker: p.isBanker,
  };
}
