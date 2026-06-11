import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Team from "@/models/Team";
import Special from "@/models/Special";
import User from "@/models/User";
import Ledger from "@/models/Ledger";
import SpecialsForm, { type SpecialValues } from "@/components/SpecialsForm";
import Avatar from "@/components/Avatar";
import Countdown from "@/components/Countdown";
import { SPECIALS_LOCK_ISO } from "@/lib/constants";
import { isLocked } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SpecialsPage() {
  const session = (await getSession())!;
  await dbConnect();

  const locked = isLocked(SPECIALS_LOCK_ISO);

  const [teams, mine] = await Promise.all([
    Team.find().sort({ group: 1, name: 1 }).lean(),
    Special.findOne({ user: session.uid }).lean(),
  ]);

  const teamOptions = teams.map((t) => ({
    code: t.code,
    name: t.name,
    flag: t.flag,
    group: t.group,
    darkHorseEligible: t.darkHorseEligible,
  }));

  const initial: SpecialValues = {
    champion: mine?.champion ?? "",
    runnerUp: mine?.runnerUp ?? "",
    goldenBoot: mine?.goldenBoot ?? "",
    goldenBall: mine?.goldenBall ?? "",
    goldenGlove: mine?.goldenGlove ?? "",
    darkHorse: mine?.darkHorse ?? "",
    totalGoals: mine?.totalGoals ?? 0,
    groupWinners: (mine?.groupWinners as Record<string, string>) ?? {},
  };

  const teamMap = new Map(teams.map((t) => [t.code, t]));
  const fmt = (code: string) => {
    const t = code ? teamMap.get(code) : null;
    return t ? `${t.flag} ${t.code}` : "—";
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">specials</h1>
          <p className="text-muted text-sm mt-1">
            the big tournament calls. editable until matchday 2 begins.
          </p>
        </div>
        <div className="glass px-4 py-2 text-sm">
          {locked ? (
            <span className="text-gold font-semibold">sealed for the summer</span>
          ) : (
            <span className="text-muted">
              locks in <Countdown to={SPECIALS_LOCK_ISO} />
            </span>
          )}
        </div>
      </div>

      {!locked ? (
        <SpecialsForm teams={teamOptions} initial={initial} />
      ) : (
        <LockedSpecials sessionUid={session.uid} fmt={fmt} />
      )}
    </div>
  );
}

async function LockedSpecials({
  sessionUid,
  fmt,
}: {
  sessionUid: string;
  fmt: (code: string) => string;
}) {
  const [specials, users, specialLedger] = await Promise.all([
    Special.find().lean(),
    User.find().lean(),
    Ledger.find({ source: "special" }).lean(),
  ]);
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));
  const pointsByUser = new Map<string, number>();
  for (const e of specialLedger) {
    const k = e.user.toString();
    pointsByUser.set(k, (pointsByUser.get(k) ?? 0) + e.points);
  }
  const settled = specialLedger.length > 0;

  const rows = specials
    .map((s) => ({ s, u: userMap.get(s.user.toString()) }))
    .filter((r) => r.u)
    .sort(
      (a, b) =>
        (pointsByUser.get(b.s.user.toString()) ?? 0) -
        (pointsByUser.get(a.s.user.toString()) ?? 0)
    );

  if (rows.length === 0) {
    return (
      <div className="glass p-10 text-center text-muted">
        nobody filed their specials before the lock. collective bottle job.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="font-display text-xl font-bold">the gc&apos;s crystal balls</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm glass">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wider text-muted border-b border-white/10">
              <th className="px-3 py-3">player</th>
              <th className="px-3 py-3">champion</th>
              <th className="px-3 py-3">finalist</th>
              <th className="px-3 py-3">dark horse</th>
              <th className="px-3 py-3 hidden md:table-cell">golden boot</th>
              <th className="px-3 py-3 hidden lg:table-cell">goals</th>
              {settled && <th className="px-3 py-3 text-right">pts</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ s, u }) => (
              <tr
                key={s._id.toString()}
                className={`border-b border-white/5 last:border-0 ${
                  u!._id.toString() === sessionUid ? "bg-pitch/5" : ""
                }`}
              >
                <td className="px-3 py-2.5">
                  <span className="flex items-center gap-2">
                    <Avatar name={u!.displayName} gradientId={u!.profile.avatarGradient} size={26} />
                    <span className="font-semibold truncate">{u!.displayName}</span>
                  </span>
                </td>
                <td className="px-3 py-2.5">{fmt(s.champion)}</td>
                <td className="px-3 py-2.5">{fmt(s.runnerUp)}</td>
                <td className="px-3 py-2.5">{fmt(s.darkHorse)}</td>
                <td className="px-3 py-2.5 hidden md:table-cell text-muted">
                  {s.goldenBoot || "—"}
                </td>
                <td className="px-3 py-2.5 hidden lg:table-cell tabular-nums text-muted">
                  {s.totalGoals || "—"}
                </td>
                {settled && (
                  <td className="px-3 py-2.5 text-right font-display font-bold text-gold tabular-nums">
                    {pointsByUser.get(s.user.toString()) ?? 0}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!settled && (
        <p className="text-xs text-muted">
          points land when the commissioner settles the tournament awards.
        </p>
      )}
    </div>
  );
}
