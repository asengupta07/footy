import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import User from "@/models/User";
import Team from "@/models/Team";
import Match from "@/models/Match";
import Prediction from "@/models/Prediction";
import Ledger from "@/models/Ledger";
import UserBadge from "@/models/UserBadge";
import Rivalry from "@/models/Rivalry";
import Avatar from "@/components/Avatar";
import ProfileEditor from "@/components/ProfileEditor";
import { getLeaderboard } from "@/lib/leaderboard";
import { scoreMatchPrediction } from "@/lib/scoring";
import { toPredictionView } from "@/lib/views";
import { BADGES, BADGE_MAP, DEFAULT_TITLE, gradientById } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const session = (await getSession())!;
  await dbConnect();

  const user = await User.findOne({ username: username.toLowerCase() }).lean();
  if (!user) notFound();
  const uid = user._id.toString();
  const isOwn = uid === session.uid;

  const [teams, earnedBadges, ledger, preds, finishedMatches, rivalries, leaderboard] =
    await Promise.all([
      Team.find().sort({ name: 1 }).lean(),
      UserBadge.find({ user: uid }).lean(),
      Ledger.find({ user: uid }).sort({ createdAt: -1 }).lean(),
      Prediction.find({ user: uid }).lean(),
      Match.find({ status: "finished" }).lean(),
      Rivalry.find({ status: "settled", $or: [{ challenger: uid }, { opponent: uid }] }).lean(),
      getLeaderboard(),
    ]);

  const row = leaderboard.find((r) => r.uid === uid);
  const total = row?.total ?? 0;
  const rank = row?.rank ?? null;

  const matchByNo = new Map(finishedMatches.map((m) => [m.matchNo, m]));
  let exact = 0;
  let correct = 0;
  let scoredCount = 0;
  let bankerHits = 0;
  let bankerPlayed = 0;
  for (const p of preds) {
    const m = matchByNo.get(p.matchNo);
    if (!m || !m.result) continue;
    scoredCount++;
    const s = scoreMatchPrediction(toPredictionView(p), m.result, m.stage, m.home);
    if (s.tier === "exact") exact++;
    if (s.tier !== "miss") correct++;
    if (p.isBanker) {
      bankerPlayed++;
      if (s.tier !== "miss") bankerHits++;
    }
  }
  const accuracy = scoredCount > 0 ? Math.round((correct / scoredCount) * 100) : null;

  const rivalryWins = rivalries.filter((r) => r.winner?.toString() === uid).length;
  const rivalryLosses = rivalries.filter(
    (r) => r.winner && r.winner.toString() !== uid
  ).length;

  const earnedKeys = new Set(earnedBadges.map((b) => b.badgeKey));
  const banner = gradientById(user.profile.bannerGradient);
  const favTeam = teams.find((t) => t.code === user.profile.favoriteTeam);
  const memberSince = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(user.createdAt);

  const titles = [
    DEFAULT_TITLE,
    ...(user.role === "admin" ? ["commissioner"] : []),
    ...earnedBadges
      .map((b) => BADGE_MAP[b.badgeKey])
      .filter((d) => d && !d.shame)
      .map((d) => d!.name),
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div
        className="h-32 sm:h-40 rounded-2xl"
        style={{ background: `linear-gradient(120deg, ${banner.from}, ${banner.to})` }}
      />
      <div className="px-4 sm:px-8 -mt-10">
        <div className="flex flex-wrap items-end gap-4">
          <Avatar
            name={user.displayName}
            gradientId={user.profile.avatarGradient}
            size={88}
            kitNumber={user.profile.kitNumber}
            className="ring-4 ring-background"
          />
          <div className="pb-1 min-w-0 flex-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              {user.displayName}
            </h1>
            <p className="text-muted text-sm">
              @{user.username} · <span className="italic">{user.profile.title}</span>
              {favTeam && (
                <span>
                  {" "}
                  · rides for {favTeam.flag} {favTeam.name}
                </span>
              )}
            </p>
          </div>
          <div className="pb-1 text-right">
            <div className="font-display font-bold text-3xl text-pitch tabular-nums">{total}</div>
            <div className="text-xs text-muted font-mono">
              {rank ? `#${rank} in the gc` : "unranked"}
            </div>
          </div>
        </div>

        {user.profile.bio && <p className="text-sm text-muted mt-4">{user.profile.bio}</p>}
        <p className="text-[11px] text-muted font-mono mt-2">
          footy member since {memberSince}
        </p>

        {isOwn && (
          <div className="mt-5">
            <ProfileEditor
              initial={{
                displayName: user.displayName,
                bio: user.profile.bio,
                avatarGradient: user.profile.avatarGradient,
                bannerGradient: user.profile.bannerGradient,
                favoriteTeam: user.profile.favoriteTeam,
                kitNumber: user.profile.kitNumber,
                title: user.profile.title,
              }}
              teams={teams.map((t) => ({ code: t.code, name: t.name, flag: t.flag }))}
              titles={titles}
            />
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
          {[
            ["exact scores", exact, "text-pitch"],
            ["accuracy", accuracy === null ? "—" : `${accuracy}%`, "text-gold"],
            [
              "banker hits",
              bankerPlayed > 0 ? `${bankerHits}/${bankerPlayed}` : "—",
              "text-vio",
            ],
            ["rivalry record", `${rivalryWins}W-${rivalryLosses}L`, "text-danger"],
          ].map(([label, value, color]) => (
            <div key={label as string} className="glass p-4 text-center">
              <div className={`font-display font-bold text-2xl tabular-nums ${color}`}>
                {value}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-muted mt-1">{label}</div>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <h2 className="font-display text-xl font-bold mb-3">badge wall</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BADGES.map((b) => {
              const earned = earnedKeys.has(b.key);
              return (
                <div
                  key={b.key}
                  className={`glass p-4 ${
                    earned
                      ? b.shame
                        ? "border-danger/40"
                        : "border-gold/40"
                      : "opacity-40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-display font-bold ${
                        earned ? (b.shame ? "text-danger" : "text-gold") : "text-muted"
                      }`}
                    >
                      {b.name}
                    </span>
                    <span className="text-[10px] font-mono text-muted">
                      {earned ? "unlocked" : "locked"}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-1">{b.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 mb-6">
          <h2 className="font-display text-xl font-bold mb-3">latest receipts</h2>
          {ledger.length === 0 ? (
            <div className="glass p-8 text-center text-muted text-sm">
              no points yet. the season is long.
            </div>
          ) : (
            <div className="glass divide-y divide-white/5">
              {ledger.slice(0, 12).map((e) => (
                <div
                  key={e._id.toString()}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-muted min-w-0 truncate">{e.label}</span>
                  <span
                    className={`font-display font-bold tabular-nums shrink-0 ${
                      e.points >= 0 ? "text-pitch" : "text-danger"
                    }`}
                  >
                    {e.points >= 0 ? `+${e.points}` : e.points}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
