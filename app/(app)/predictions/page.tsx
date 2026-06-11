import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Match from "@/models/Match";
import Team from "@/models/Team";
import Prediction from "@/models/Prediction";
import MatchCard from "@/components/MatchCard";
import { buildTeamMap, toMatchView, toPredictionView } from "@/lib/views";
import { matchPhase, scoreMatchPrediction, type Tier } from "@/lib/scoring";
import { PHASE_LABELS, type Phase } from "@/lib/constants";
import { formatKickoffDay, isMatchLocked } from "@/lib/format";

export const dynamic = "force-dynamic";

const SECTION_ORDER: Phase[] = ["md1", "md2", "md3", "r32", "r16", "qf", "sf", "3pl", "final"];

export default async function PredictionsPage() {
  const session = (await getSession())!;
  await dbConnect();

  const [matches, teams, preds] = await Promise.all([
    Match.find().sort({ kickoff: 1, matchNo: 1 }).lean(),
    Team.find().lean(),
    Prediction.find({ user: session.uid }).lean(),
  ]);

  const teamMap = buildTeamMap(teams);
  const predByMatch = new Map(preds.map((p) => [p.matchNo, p]));

  const upcoming = matches.filter((m) => !isMatchLocked(m.matchNo, m.kickoff));
  const predictedUpcoming = upcoming.filter((m) => predByMatch.has(m.matchNo));

  const sections = SECTION_ORDER.map((phase) => ({
    phase,
    matches: matches.filter((m) => matchPhase(m.stage, m.matchday) === phase),
  })).filter((s) => s.matches.length > 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">predictions</h1>
          <p className="text-muted text-sm mt-1">
            call all 104. exact score pays 10x. the armband doubles one game a round.
          </p>
        </div>
        <div className="glass px-4 py-2 text-sm">
          <span className="text-pitch font-display font-bold text-xl tabular-nums">
            {predictedUpcoming.length}
          </span>
          <span className="text-muted">/{upcoming.length} upcoming locked in</span>
        </div>
      </div>

      <nav className="sticky top-[104px] z-30 flex gap-1.5 overflow-x-auto pb-3 mb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sections.map((s) => (
          <a
            key={s.phase}
            href={`#${s.phase}`}
            className="whitespace-nowrap text-xs font-mono px-3 py-1.5 rounded-full bg-surface/90 border border-white/10 text-muted hover:text-pitch hover:border-pitch/40 transition-colors backdrop-blur"
          >
            {PHASE_LABELS[s.phase]}
          </a>
        ))}
      </nav>

      <div className="space-y-12">
        {sections.map((section) => {
          // sub-group by IST day
          const byDay = new Map<string, typeof section.matches>();
          for (const m of section.matches) {
            const day = formatKickoffDay(m.kickoff);
            if (!byDay.has(day)) byDay.set(day, []);
            byDay.get(day)!.push(m);
          }
          return (
            <section key={section.phase} id={section.phase} className="scroll-mt-36">
              <h2 className="font-display text-xl font-bold mb-1">
                {PHASE_LABELS[section.phase]}
              </h2>
              <div className="h-px bg-gradient-to-r from-pitch/50 to-transparent mb-5" />
              <div className="space-y-7">
                {[...byDay.entries()].map(([day, dayMatches]) => (
                  <div key={day}>
                    <h3 className="text-xs uppercase tracking-[0.2em] text-muted font-mono mb-3">
                      {day}
                    </h3>
                    <div className="grid gap-3 lg:grid-cols-2">
                      {dayMatches.map((m) => {
                        const pred = predByMatch.get(m.matchNo);
                        let score: { tier: Tier; total: number } | null = null;
                        if (m.status === "finished" && m.result && pred) {
                          const s = scoreMatchPrediction(
                            toPredictionView(pred),
                            m.result,
                            m.stage,
                            m.home
                          );
                          score = { tier: s.tier, total: s.total };
                        }
                        return (
                          <MatchCard
                            key={m.matchNo}
                            match={toMatchView(m, teamMap)}
                            prediction={pred ? toPredictionView(pred) : null}
                            score={score}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
