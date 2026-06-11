import Link from "next/link";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { getLeaderboard } from "@/lib/leaderboard";
import Podium from "@/components/Podium";
import Sparkline from "@/components/Sparkline";
import Avatar from "@/components/Avatar";

export const dynamic = "force-dynamic";

const SOURCE_COLORS: Record<string, string> = {
  match: "var(--pitch)",
  special: "var(--gold)",
  challenge: "#22d3ee",
  debate: "var(--vio)",
  rivalry: "var(--danger)",
  badge: "#fb923c",
};

const SOURCE_LABELS: Record<string, string> = {
  match: "matches",
  special: "specials",
  challenge: "challenges",
  debate: "debates",
  rivalry: "rivalries",
  badge: "badges",
};

function Movement({ value }: { value: number }) {
  if (value > 0) {
    return <span className="text-pitch text-xs font-mono" title={`up ${value}`}>▲{value}</span>;
  }
  if (value < 0) {
    return <span className="text-danger text-xs font-mono" title={`down ${-value}`}>▼{-value}</span>;
  }
  return <span className="text-muted text-xs font-mono">—</span>;
}

export default async function LeaderboardPage() {
  const session = (await getSession())!;
  await dbConnect();
  const rows = await getLeaderboard();

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">the table</h1>
        <p className="text-muted text-sm mt-1">
          the table never lies. movement vs last completed round.
        </p>
      </div>

      <Podium
        top3={rows.slice(0, 3).map((r) => ({
          username: r.username,
          displayName: r.displayName,
          avatarGradient: r.avatarGradient,
          title: r.title,
          total: r.total,
          exactCount: r.exactCount,
        }))}
      />

      <div className="mt-10 glass overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wider text-muted border-b border-white/10">
              <th className="px-4 py-3 w-12">#</th>
              <th className="px-2 py-3">player</th>
              <th className="px-2 py-3 text-center hidden sm:table-cell" title="exact scores">
                snipes
              </th>
              <th className="px-2 py-3 hidden md:table-cell">form</th>
              <th className="px-2 py-3 hidden lg:table-cell">sources</th>
              <th className="px-4 py-3 text-right">pts</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isYou = r.uid === session.uid;
              const sourceTotal = Object.values(r.bySource).reduce(
                (s, v) => s + Math.max(v, 0),
                0
              );
              return (
                <tr
                  key={r.uid}
                  className={`border-b border-white/5 last:border-0 ${
                    isYou ? "bg-pitch/5" : ""
                  } hover:bg-white/[0.03] transition-colors`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-display font-bold tabular-nums ${
                          r.rank === 1 ? "text-gold" : r.rank <= 3 ? "text-foreground" : "text-muted"
                        }`}
                      >
                        {r.rank}
                      </span>
                      <Movement value={r.movement} />
                    </div>
                  </td>
                  <td className="px-2 py-3">
                    <Link
                      href={`/profile/${r.username}`}
                      className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
                    >
                      <Avatar name={r.displayName} gradientId={r.avatarGradient} size={32} />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">
                          {r.displayName}
                          {isYou && <span className="text-muted font-normal text-xs"> (you)</span>}
                        </div>
                        <div className="text-[11px] text-muted italic truncate">
                          {r.title}
                          {r.badgeCount > 0 && (
                            <span className="not-italic font-mono"> · {r.badgeCount} badges</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className="px-2 py-3 text-center hidden sm:table-cell">
                    <span className={`tabular-nums ${r.exactCount > 0 ? "text-pitch font-semibold" : "text-muted"}`}>
                      {r.exactCount}
                    </span>
                  </td>
                  <td className="px-2 py-3 hidden md:table-cell">
                    <Sparkline data={r.sparkline} />
                  </td>
                  <td className="px-2 py-3 hidden lg:table-cell">
                    <div className="flex h-2 w-36 rounded-full overflow-hidden bg-white/5">
                      {Object.entries(r.bySource)
                        .filter(([, v]) => v > 0)
                        .map(([source, v]) => (
                          <div
                            key={source}
                            style={{
                              width: `${(v / Math.max(sourceTotal, 1)) * 100}%`,
                              background: SOURCE_COLORS[source] ?? "#888",
                            }}
                            title={`${SOURCE_LABELS[source] ?? source}: ${v}`}
                          />
                        ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-display font-bold text-lg tabular-nums">{r.total}</span>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  no players yet. share the invite code in the gc.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-muted">
        {Object.entries(SOURCE_LABELS).map(([key, label]) => (
          <span key={key} className="flex items-center gap-1.5">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ background: SOURCE_COLORS[key] }}
            />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
