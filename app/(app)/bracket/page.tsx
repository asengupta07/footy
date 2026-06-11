import Link from "next/link";
import { dbConnect } from "@/lib/db";
import Match from "@/models/Match";
import Team from "@/models/Team";
import { buildTeamMap, type TeamLite } from "@/lib/views";
import type { IMatch } from "@/models/Match";
import { slotLabel, formatKickoff } from "@/lib/format";
import { computeGroupTable } from "@/lib/scoring";
import { STAGE_INFO } from "@/lib/constants";

export const dynamic = "force-dynamic";

function Side({
  code,
  team,
  goals,
  winner,
}: {
  code: string;
  team: TeamLite | null;
  goals: number | null;
  winner: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 ${
        winner ? "text-foreground font-semibold" : goals !== null ? "text-muted" : ""
      }`}
    >
      <span className="flex items-center gap-1.5 min-w-0 text-sm">
        {team ? (
          <>
            <span>{team.flag}</span>
            <span className="truncate">{team.code}</span>
          </>
        ) : (
          <span className="text-muted italic text-xs truncate">{slotLabel(code)}</span>
        )}
      </span>
      {goals !== null && <span className="font-display font-bold tabular-nums">{goals}</span>}
    </div>
  );
}

function BracketCard({ m, teamMap }: { m: IMatch; teamMap: Record<string, TeamLite> }) {
  const finished = m.status === "finished" && m.result;
  let winnerSide: "home" | "away" | null = null;
  if (finished) {
    if (m.result!.homeGoals > m.result!.awayGoals) winnerSide = "home";
    else if (m.result!.homeGoals < m.result!.awayGoals) winnerSide = "away";
    else winnerSide = m.result!.koWinner === m.home ? "home" : "away";
  }
  return (
    <Link
      href={`/matches/${m.matchNo}`}
      className="glass glass-hover block w-44 shrink-0 divide-y divide-white/5"
    >
      <div className="px-2.5 py-1 text-[10px] font-mono text-muted flex justify-between">
        <span>m{m.matchNo}</span>
        <span>{formatKickoff(m.kickoff)}</span>
      </div>
      <Side
        code={m.home}
        team={teamMap[m.home] ?? null}
        goals={finished ? m.result!.homeGoals : null}
        winner={winnerSide === "home"}
      />
      <Side
        code={m.away}
        team={teamMap[m.away] ?? null}
        goals={finished ? m.result!.awayGoals : null}
        winner={winnerSide === "away"}
      />
    </Link>
  );
}

export default async function BracketPage() {
  await dbConnect();
  const [matches, teams] = await Promise.all([
    Match.find().sort({ matchNo: 1 }).lean(),
    Team.find().sort({ group: 1, code: 1 }).lean(),
  ]);
  const teamMap = buildTeamMap(teams);

  const rounds: { key: "r32" | "r16" | "qf" | "sf" | "final" | "3pl"; matches: IMatch[] }[] = (
    ["r32", "r16", "qf", "sf", "final"] as const
  ).map((key) => ({
    key,
    matches: matches.filter((m) => m.stage === key).sort((a, b) => a.matchNo - b.matchNo),
  }));
  const thirdPlace = matches.find((m) => m.stage === "3pl");

  // live group tables from whatever has finished so far
  const groups = [...new Set(teams.map((t) => t.group))].sort();

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">the road to the final</h1>
        <p className="text-muted text-sm mt-1">
          the bracket fills itself as results land. winner takes the gold gradient.
        </p>
      </div>

      <div className="overflow-x-auto pb-4 -mx-4 px-4">
        <div className="flex gap-6 min-w-max items-stretch">
          {rounds.map((round) => (
            <div key={round.key} className="flex flex-col">
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-muted mb-3 text-center">
                {STAGE_INFO[round.key].label}
                <span className="text-pitch ml-2">{STAGE_INFO[round.key].multiplier}x</span>
              </h2>
              <div className="flex flex-col justify-around gap-3 flex-1">
                {round.matches.map((m) => (
                  <BracketCard key={m.matchNo} m={m} teamMap={teamMap} />
                ))}
                {round.key === "final" && thirdPlace && (
                  <div className="mt-6">
                    <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted mb-2 text-center">
                      third place
                    </h3>
                    <BracketCard m={thirdPlace} teamMap={teamMap} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="font-display text-xl font-bold mb-1">group standings</h2>
        <div className="h-px bg-gradient-to-r from-pitch/50 to-transparent mb-5" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => {
            const groupMatches = matches.filter(
              (m) => m.stage === "group" && m.group === g && m.status === "finished" && m.result
            );
            const codes = teams.filter((t) => t.group === g).map((t) => t.code);
            const table = computeGroupTable(
              codes,
              groupMatches.map((m) => ({
                home: m.home,
                away: m.away,
                homeGoals: m.result!.homeGoals,
                awayGoals: m.result!.awayGoals,
              }))
            );
            return (
              <div key={g} className="glass p-4">
                <h3 className="font-display font-bold text-sm mb-2">group {g}</h3>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-muted text-[10px] uppercase">
                      <th className="text-left pb-1">team</th>
                      <th className="w-7 text-center pb-1">p</th>
                      <th className="w-7 text-center pb-1">gd</th>
                      <th className="w-8 text-right pb-1">pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((row, i) => {
                      const t = teamMap[row.code];
                      return (
                        <tr
                          key={row.code}
                          className={`border-t border-white/5 ${i < 2 ? "text-foreground" : "text-muted"}`}
                        >
                          <td className="py-1">
                            <span className="flex items-center gap-1.5">
                              <span className={`w-1 h-3.5 rounded-full ${i < 2 ? "bg-pitch" : i === 2 ? "bg-gold/60" : "bg-transparent"}`} />
                              {t?.flag} {row.code}
                            </span>
                          </td>
                          <td className="text-center tabular-nums">{row.played}</td>
                          <td className="text-center tabular-nums">
                            {row.gd > 0 ? `+${row.gd}` : row.gd}
                          </td>
                          <td className="text-right font-semibold tabular-nums">{row.points}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-muted mt-3">
          green: top two go through. gold: third place, might sneak into the r32.
        </p>
      </div>
    </div>
  );
}
