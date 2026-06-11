import Link from "next/link";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import User from "@/models/User";
import Match from "@/models/Match";
import Rivalry from "@/models/Rivalry";
import Team from "@/models/Team";
import RivalryForm from "@/components/RivalryForm";
import RivalryRespond from "@/components/RivalryRespond";
import { buildTeamMap } from "@/lib/views";
import { formatKickoff, slotLabel, isMatchLocked } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function RivalriesPage() {
  const session = (await getSession())!;
  await dbConnect();

  const [users, matches, teams, rivalries] = await Promise.all([
    User.find().sort({ displayName: 1 }).lean(),
    Match.find().sort({ kickoff: 1 }).lean(),
    Team.find().lean(),
    Rivalry.find().sort({ createdAt: -1 }).lean(),
  ]);

  const teamMap = buildTeamMap(teams);
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));
  const matchMap = new Map(matches.map((m) => [m.matchNo, m]));

  const matchLabel = (matchNo: number) => {
    const m = matchMap.get(matchNo);
    if (!m) return `m${matchNo}`;
    const h = teamMap[m.home]?.code ?? slotLabel(m.home);
    const a = teamMap[m.away]?.code ?? slotLabel(m.away);
    return `m${m.matchNo}: ${h} v ${a} — ${formatKickoff(m.kickoff)}`;
  };

  const upcoming = matches
    .filter((m) => !isMatchLocked(m.matchNo, m.kickoff))
    .slice(0, 40)
    .map((m) => ({ matchNo: m.matchNo, label: matchLabel(m.matchNo) }));

  const players = users
    .filter((u) => u._id.toString() !== session.uid)
    .map((u) => ({ username: u.username, displayName: u.displayName }));

  const mine = rivalries.filter(
    (r) =>
      r.challenger.toString() === session.uid || r.opponent.toString() === session.uid
  );
  const incoming = mine.filter(
    (r) => r.status === "pending" && r.opponent.toString() === session.uid
  );
  const outgoing = mine.filter(
    (r) => r.status === "pending" && r.challenger.toString() === session.uid
  );
  const live = rivalries.filter((r) => r.status === "accepted");
  const history = rivalries.filter((r) => ["settled", "declined", "void"].includes(r.status));

  function Row({ r, action }: { r: (typeof rivalries)[number]; action?: React.ReactNode }) {
    const c = userMap.get(r.challenger.toString());
    const o = userMap.get(r.opponent.toString());
    const winner = r.winner ? userMap.get(r.winner.toString()) : null;
    return (
      <div className="glass px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm">
            <span className="font-semibold">{c?.displayName ?? "?"}</span>
            <span className="text-danger font-display font-bold mx-2">vs</span>
            <span className="font-semibold">{o?.displayName ?? "?"}</span>
            <span className="text-muted ml-2 font-mono text-xs">{r.stake} pts</span>
          </div>
          <Link
            href={`/matches/${r.matchNo}`}
            className="text-xs text-muted hover:text-pitch transition-colors"
          >
            {matchLabel(r.matchNo)}
          </Link>
          {r.trashTalk && (
            <p className="text-xs text-muted italic mt-1">&ldquo;{r.trashTalk}&rdquo;</p>
          )}
        </div>
        <div className="shrink-0">
          {action ??
            (r.status === "settled" ? (
              winner ? (
                <span className="text-xs font-semibold text-gold">
                  {winner.displayName} took the bag
                </span>
              ) : (
                <span className="text-xs text-muted">dead even — stakes returned</span>
              )
            ) : r.status === "declined" ? (
              <span className="text-xs text-muted">ducked</span>
            ) : r.status === "void" ? (
              <span className="text-xs text-muted">expired</span>
            ) : r.status === "pending" ? (
              <span className="text-xs text-gold">awaiting answer</span>
            ) : (
              <span className="text-xs text-pitch">on</span>
            ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">rivalries</h1>
        <p className="text-muted text-sm mt-1">
          settle it on the pitch. one match, two predictions, stake on the line.
        </p>
      </div>

      <RivalryForm players={players} matches={upcoming} />

      <div className="space-y-10 mt-10">
        {incoming.length > 0 && (
          <section>
            <h2 className="text-xs uppercase tracking-[0.2em] text-gold font-mono mb-3">
              you have been called out
            </h2>
            <div className="space-y-2">
              {incoming.map((r) => (
                <Row key={r._id.toString()} r={r} action={<RivalryRespond rivalryId={r._id.toString()} />} />
              ))}
            </div>
          </section>
        )}

        {outgoing.length > 0 && (
          <section>
            <h2 className="text-xs uppercase tracking-[0.2em] text-muted font-mono mb-3">
              your callouts, awaiting courage
            </h2>
            <div className="space-y-2">
              {outgoing.map((r) => (
                <Row key={r._id.toString()} r={r} />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-xs uppercase tracking-[0.2em] text-muted font-mono mb-3">
            live beef around the gc
          </h2>
          {live.length === 0 ? (
            <div className="glass p-8 text-center text-muted text-sm">
              no active rivalries. everyone is being suspiciously nice.
            </div>
          ) : (
            <div className="space-y-2">
              {live.map((r) => (
                <Row key={r._id.toString()} r={r} />
              ))}
            </div>
          )}
        </section>

        {history.length > 0 && (
          <section>
            <h2 className="text-xs uppercase tracking-[0.2em] text-muted font-mono mb-3">
              receipts
            </h2>
            <div className="space-y-2">
              {history.slice(0, 20).map((r) => (
                <Row key={r._id.toString()} r={r} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
