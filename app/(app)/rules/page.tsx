import { MATCH_POINTS, SPECIAL_POINTS, STAGE_INFO, RIVALRY_STAKES, BADGES, BADGE_BONUS_POINTS } from "@/lib/constants";

export const dynamic = "force-static";

export default function RulesPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold">the rulebook</h1>
        <p className="text-muted text-sm mt-1">
          read it once so you cannot say you did not know.
        </p>
      </div>

      <section className="glass p-6">
        <h2 className="font-display text-xl font-bold mb-3">match predictions</h2>
        <p className="text-sm text-muted mb-4">
          predict the scoreline of every match. predictions normally lock at kickoff; any
          commissioner extension is shown on the match countdown.
        </p>
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-white/5">
              <td className="py-2">exact scoreline</td>
              <td className="py-2 text-right font-display font-bold text-pitch">
                {MATCH_POINTS.exact} pts
              </td>
            </tr>
            <tr className="border-b border-white/5">
              <td className="py-2">right result + right goal margin</td>
              <td className="py-2 text-right font-display font-bold text-gold">
                {MATCH_POINTS.diff} pts
              </td>
            </tr>
            <tr className="border-b border-white/5">
              <td className="py-2">right result only</td>
              <td className="py-2 text-right font-display font-bold">{MATCH_POINTS.result} pts</td>
            </tr>
            <tr>
              <td className="py-2">knockout: called who advances (covers pens)</td>
              <td className="py-2 text-right font-display font-bold text-vio">
                +{MATCH_POINTS.koAdvanceBonus} pts
              </td>
            </tr>
          </tbody>
        </table>
        <p className="text-xs text-muted mt-3">
          90-minute scoreline for knockouts. if you predict a knockout draw you also pick who
          goes through.
        </p>
      </section>

      <section className="glass p-6">
        <h2 className="font-display text-xl font-bold mb-3">stage multipliers</h2>
        <p className="text-sm text-muted mb-4">
          deeper rounds, bigger swings. all match points (including the advance bonus) get
          multiplied:
        </p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(STAGE_INFO).map(([key, s]) => (
            <span key={key} className="px-3 py-1.5 rounded-full bg-white/5 text-sm font-mono">
              {s.short} <span className="text-pitch font-bold">{s.multiplier}x</span>
            </span>
          ))}
        </div>
      </section>

      <section className="glass p-6 border-gold/30">
        <h2 className="font-display text-xl font-bold mb-3">
          the armband <span className="text-gold">(C)</span>
        </h2>
        <p className="text-sm text-muted">
          one banker per group-stage matchday and one per knockout round.{" "}
          <span className="text-foreground font-semibold">doubles everything</span> that match
          pays. once your banker match&apos;s betting deadline passes, the armband is committed.
        </p>
      </section>

      <section className="glass p-6">
        <h2 className="font-display text-xl font-bold mb-3">specials</h2>
        <p className="text-sm text-muted mb-4">
          editable until matchday 2 begins. one set per player, settled when the trophy is lifted.
        </p>
        <ul className="text-sm space-y-2">
          <li className="flex justify-between border-b border-white/5 pb-2">
            <span>world champion</span>
            <span className="font-display font-bold text-gold">{SPECIAL_POINTS.champion}</span>
          </li>
          <li className="flex justify-between border-b border-white/5 pb-2">
            <span>beaten-finalist pick reaches the final</span>
            <span className="font-display font-bold">{SPECIAL_POINTS.runnerUp}</span>
          </li>
          <li className="flex justify-between border-b border-white/5 pb-2">
            <span>golden boot / ball / glove</span>
            <span className="font-display font-bold">
              {SPECIAL_POINTS.goldenBoot} / {SPECIAL_POINTS.goldenBall} / {SPECIAL_POINTS.goldenGlove}
            </span>
          </li>
          <li className="flex justify-between border-b border-white/5 pb-2">
            <span>each correct group winner</span>
            <span className="font-display font-bold">{SPECIAL_POINTS.groupWinner}</span>
          </li>
          <li className="flex justify-between">
            <span>closest total-goals call (ties split it)</span>
            <span className="font-display font-bold">{SPECIAL_POINTS.totalGoals}</span>
          </li>
        </ul>
      </section>

      <section className="glass p-6 border-vio/30">
        <h2 className="font-display text-xl font-bold mb-3">the dark horse</h2>
        <p className="text-sm text-muted mb-4">
          pick one certified outsider before the tournament. the favourites are banned from
          this list. you get paid for how far they ride:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          {(
            [
              ["quarters", SPECIAL_POINTS.darkHorse.qf],
              ["semis", SPECIAL_POINTS.darkHorse.sf],
              ["final", SPECIAL_POINTS.darkHorse.final],
              ["champions", SPECIAL_POINTS.darkHorse.champion],
            ] as const
          ).map(([label, pts]) => (
            <div key={label} className="glass p-3">
              <div className="font-display font-bold text-xl text-vio">{pts}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="glass p-6">
        <h2 className="font-display text-xl font-bold mb-3">challenges + debates</h2>
        <p className="text-sm text-muted">
          the commissioner drops random side quests (default 10 pts) and spicy debates (default
          15 pts) throughout the tournament. answer before they lock. reality settles them.
        </p>
      </section>

      <section className="glass p-6 border-danger/30">
        <h2 className="font-display text-xl font-bold mb-3">rivalries</h2>
        <p className="text-sm text-muted">
          call out anyone in the gc on a single match with a stake of{" "}
          {RIVALRY_STAKES.join("/")} points. they accept or duck. whoever&apos;s prediction
          scores higher takes the stake off the loser — banker doubling does not count, raw
          knowledge only. tie returns the stakes. declining is legal but it will be remembered.
        </p>
      </section>

      <section className="glass p-6">
        <h2 className="font-display text-xl font-bold mb-3">badges</h2>
        <p className="text-sm text-muted mb-4">
          unlock badges by being him (or by being cooked). each non-shame badge pays a one-time{" "}
          {BADGE_BONUS_POINTS}-point drip bonus and unlocks its name as a profile title.
        </p>
        <ul className="text-sm space-y-1.5">
          {BADGES.map((b) => (
            <li key={b.key} className="flex gap-3">
              <span
                className={`font-display font-bold shrink-0 w-44 ${
                  b.shame ? "text-danger" : "text-gold"
                }`}
              >
                {b.name}
              </span>
              <span className="text-muted">{b.description}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-center text-xs text-muted font-mono pb-4">
        commissioner&apos;s verdicts are final. cope accordingly.
      </p>
    </div>
  );
}
