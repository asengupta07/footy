import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Match from "@/models/Match";
import Team from "@/models/Team";
import User from "@/models/User";
import Special from "@/models/Special";
import Challenge from "@/models/Challenge";
import Debate from "@/models/Debate";
import {
  AdminResultForm,
  AdminSlotForm,
  AdminPollCreate,
  AdminPollSettle,
  AdminSpecialsSettle,
} from "@/components/AdminPanels";
import { buildTeamMap } from "@/lib/views";
import { computeGroupTable, type TableRow } from "@/lib/scoring";
import { formatKickoff, slotLabel, isTeamCode, isMatchLocked } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/dashboard");

  await dbConnect();
  const [matches, teams, users, specials, challenges, debates] = await Promise.all([
    Match.find().sort({ kickoff: 1, matchNo: 1 }).lean(),
    Team.find().sort({ code: 1 }).lean(),
    User.find().sort({ createdAt: 1 }).lean(),
    Special.find().lean(),
    Challenge.find().sort({ locksAt: 1 }).lean(),
    Debate.find().sort({ locksAt: 1 }).lean(),
  ]);

  const teamMap = buildTeamMap(teams);

  const matchLabel = (m: (typeof matches)[number]) => {
    const h = teamMap[m.home]?.code ?? slotLabel(m.home);
    const a = teamMap[m.away]?.code ?? slotLabel(m.away);
    return `m${m.matchNo}: ${h} v ${a} — ${formatKickoff(m.kickoff)}`;
  };

  const needsResult = matches.filter(
    (m) => m.status === "scheduled" && isMatchLocked(m.matchNo, m.kickoff)
  );
  const finished = matches.filter((m) => m.status === "finished");
  const recentFinished = [...finished].reverse().slice(0, 6);

  // unresolved knockout slots whose match hasn't kicked off
  const unresolvedSlots: { matchNo: number; side: "home" | "away"; slotText: string }[] = [];
  for (const m of matches) {
    if (m.status !== "scheduled") continue;
    if (m.stage === "group") continue;
    if (!isTeamCode(m.home)) {
      unresolvedSlots.push({ matchNo: m.matchNo, side: "home", slotText: slotLabel(m.homeSlot) });
    }
    if (!isTeamCode(m.away)) {
      unresolvedSlots.push({ matchNo: m.matchNo, side: "away", slotText: slotLabel(m.awaySlot) });
    }
  }

  // ranked third-places helper (only meaningful once groups wrap up)
  const groups = [...new Set(teams.map((t) => t.group))].sort();
  const thirds: (TableRow & { group: string })[] = [];
  for (const g of groups) {
    const gm = matches.filter(
      (m) => m.stage === "group" && m.group === g && m.status === "finished" && m.result
    );
    if (gm.length < 6) continue;
    const codes = teams.filter((t) => t.group === g).map((t) => t.code);
    const table = computeGroupTable(
      codes,
      gm.map((m) => ({
        home: m.home,
        away: m.away,
        homeGoals: m.result!.homeGoals,
        awayGoals: m.result!.awayGoals,
      }))
    );
    thirds.push({ ...table[2], group: g });
  }
  thirds.sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf);

  const allFinished = matches.every((m) => m.status === "finished");
  const openChallenges = challenges.filter((c) => c.status === "open");
  const openDebates = debates.filter((d) => d.status === "open");

  return (
    <div className="space-y-12">
      <div>
        <h1 className="font-display text-3xl font-bold">
          commissioner&apos;s office <span className="text-gold">.</span>
        </h1>
        <p className="text-muted text-sm mt-1">
          results in, points out. settling is idempotent — re-submit to correct a score.
        </p>
      </div>

      <section>
        <h2 className="font-display text-xl font-bold mb-3">
          results needed{" "}
          <span className="text-gold font-mono text-sm">{needsResult.length}</span>
        </h2>
        {needsResult.length === 0 ? (
          <div className="glass p-6 text-center text-muted text-sm">
            all caught up. go watch the football.
          </div>
        ) : (
          <div className="space-y-2">
            {needsResult.map((m) => (
              <AdminResultForm
                key={m.matchNo}
                matchNo={m.matchNo}
                label={matchLabel(m)}
                isKnockout={m.stage !== "group"}
                homeCode={m.home}
                awayCode={m.away}
                existing={null}
              />
            ))}
          </div>
        )}
      </section>

      {recentFinished.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-bold mb-3">recently settled (amendable)</h2>
          <div className="space-y-2">
            {recentFinished.map((m) => (
              <AdminResultForm
                key={m.matchNo}
                matchNo={m.matchNo}
                label={matchLabel(m)}
                isKnockout={m.stage !== "group"}
                homeCode={m.home}
                awayCode={m.away}
                existing={
                  m.result
                    ? {
                        homeGoals: m.result.homeGoals,
                        awayGoals: m.result.awayGoals,
                        koWinner: m.result.koWinner,
                      }
                    : null
                }
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-display text-xl font-bold mb-3">bracket slots</h2>
        <p className="text-xs text-muted mb-3">
          winners and runners-up propagate automatically when a group or knockout match
          settles. third-place qualifiers are yours to assign (fifa&apos;s combinatorics, your
          call). you can also override any slot here.
        </p>
        {thirds.length > 0 && (
          <div className="glass p-4 mb-4">
            <h3 className="text-xs uppercase tracking-wider text-muted font-mono mb-2">
              third places, ranked
            </h3>
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              {thirds.map((t, i) => (
                <span key={t.code} className="px-2 py-1 rounded bg-white/5">
                  {i + 1}. {t.code} ({t.group}) — {t.points}pts, gd {t.gd > 0 ? `+${t.gd}` : t.gd}
                  {i < 8 ? " ✓" : ""}
                </span>
              ))}
            </div>
          </div>
        )}
        {unresolvedSlots.length === 0 ? (
          <div className="glass p-6 text-center text-muted text-sm">
            no unresolved slots right now.
          </div>
        ) : (
          <div className="glass p-4 space-y-3">
            {unresolvedSlots.map((s) => (
              <AdminSlotForm
                key={`${s.matchNo}-${s.side}`}
                matchNo={s.matchNo}
                side={s.side}
                slotText={s.slotText}
                teams={teams.map((t) => ({ code: t.code, name: t.name }))}
              />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <AdminPollCreate kind="challenge" />
          {openChallenges.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs uppercase tracking-wider text-muted font-mono">
                open challenges
              </h3>
              {openChallenges.map((c) => (
                <AdminPollSettle
                  key={c._id.toString()}
                  kind="challenge"
                  id={c._id.toString()}
                  title={c.title}
                  options={c.options}
                />
              ))}
            </div>
          )}
        </div>
        <div className="space-y-4">
          <AdminPollCreate kind="debate" />
          {openDebates.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs uppercase tracking-wider text-muted font-mono">
                open debates
              </h3>
              {openDebates.map((d) => (
                <AdminPollSettle
                  key={d._id.toString()}
                  kind="debate"
                  id={d._id.toString()}
                  title={d.question}
                  options={d.options}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold mb-3">tournament awards</h2>
        <AdminSpecialsSettle disabled={!allFinished} />
        {specials.length > 0 && (
          <div className="glass p-4 mt-4 overflow-x-auto">
            <h3 className="text-xs uppercase tracking-wider text-muted font-mono mb-2">
              what the players wrote (for spelling checks)
            </h3>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-muted text-left">
                  <th className="py-1 pr-3">player</th>
                  <th className="py-1 pr-3">boot</th>
                  <th className="py-1 pr-3">ball</th>
                  <th className="py-1 pr-3">glove</th>
                </tr>
              </thead>
              <tbody>
                {specials.map((s) => {
                  const u = users.find((u) => u._id.toString() === s.user.toString());
                  return (
                    <tr key={s._id.toString()} className="border-t border-white/5">
                      <td className="py-1.5 pr-3 font-semibold">{u?.displayName ?? "?"}</td>
                      <td className="py-1.5 pr-3">{s.goldenBoot || "—"}</td>
                      <td className="py-1.5 pr-3">{s.goldenBall || "—"}</td>
                      <td className="py-1.5 pr-3">{s.goldenGlove || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-xl font-bold mb-3">the gc</h2>
        <div className="glass p-4">
          <div className="flex flex-wrap gap-2 text-xs">
            {users.map((u) => (
              <span key={u._id.toString()} className="px-2.5 py-1 rounded-full bg-white/5 font-mono">
                {u.displayName} (@{u.username}){u.role === "admin" ? " — commissioner" : ""}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
