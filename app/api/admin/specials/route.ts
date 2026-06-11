import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import Match from "@/models/Match";
import Team from "@/models/Team";
import Special from "@/models/Special";
import Ledger from "@/models/Ledger";
import { computeGroupTable } from "@/lib/scoring";
import { awardBadge } from "@/lib/badges";
import { SPECIAL_POINTS } from "@/lib/constants";

function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// fuzzy-but-fair name match: either side contains the other after normalization
function nameMatches(pick: string, official: string): boolean {
  const a = normalize(pick);
  const b = normalize(official);
  if (!a || !b) return false;
  return a.includes(b) || b.includes(a);
}

// settle every tournament special at once. requires the full tournament finished.
// idempotent — safe to re-run with corrected award winners.
export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "commissioner only" }, { status: 403 });

  let body: { goldenBoot?: string; goldenBall?: string; goldenGlove?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  await dbConnect();
  const matches = await Match.find().lean();
  const unfinished = matches.filter((m) => m.status !== "finished");
  if (unfinished.length > 0) {
    return NextResponse.json(
      { error: `${unfinished.length} matches still unsettled — finish the tournament first` },
      { status: 400 }
    );
  }

  const final = matches.find((m) => m.stage === "final")!;
  const championCode =
    final.result!.homeGoals > final.result!.awayGoals
      ? final.home
      : final.result!.homeGoals < final.result!.awayGoals
        ? final.away
        : final.result!.koWinner!;
  const finalists = [final.home, final.away];

  const sfTeams = matches
    .filter((m) => m.stage === "sf")
    .flatMap((m) => [m.home, m.away]);
  const qfTeams = matches
    .filter((m) => m.stage === "qf")
    .flatMap((m) => [m.home, m.away]);

  // actual group winners
  const teams = await Team.find().lean();
  const groups = [...new Set(teams.map((t) => t.group))];
  const actualGroupWinners: Record<string, string> = {};
  for (const g of groups) {
    const gm = matches.filter((m) => m.stage === "group" && m.group === g);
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
    actualGroupWinners[g] = table[0].code;
  }

  const actualTotalGoals = matches.reduce(
    (sum, m) => sum + m.result!.homeGoals + m.result!.awayGoals,
    0
  );

  const specials = await Special.find().lean();

  // closest total-goals call(s) split the pot
  let bestDiff = Infinity;
  for (const s of specials) {
    bestDiff = Math.min(bestDiff, Math.abs(s.totalGoals - actualTotalGoals));
  }
  const goalWinners = specials.filter(
    (s) => Math.abs(s.totalGoals - actualTotalGoals) === bestDiff
  );
  const goalShare = goalWinners.length
    ? Math.round(SPECIAL_POINTS.totalGoals / goalWinners.length)
    : 0;

  await Ledger.deleteMany({ source: "special" });

  for (const s of specials) {
    const uid = s.user.toString();
    const entries: {
      user: typeof s.user;
      source: "special";
      refId: string;
      points: number;
      label: string;
      phase: "bonus";
    }[] = [];
    const add = (points: number, label: string) =>
      entries.push({ user: s.user, source: "special", refId: "tournament", points, label, phase: "bonus" });

    if (s.champion && s.champion === championCode) {
      add(SPECIAL_POINTS.champion, `called the champion: ${championCode}`);
      await awardBadge(uid, "called_it");
    }
    if (s.runnerUp && finalists.includes(s.runnerUp) && s.runnerUp !== championCode) {
      add(SPECIAL_POINTS.runnerUp, `runner-up pick ${s.runnerUp} reached the final`);
    }
    if (body.goldenBoot && nameMatches(s.goldenBoot, body.goldenBoot)) {
      add(SPECIAL_POINTS.goldenBoot, `golden boot: ${body.goldenBoot}`);
    }
    if (body.goldenBall && nameMatches(s.goldenBall, body.goldenBall)) {
      add(SPECIAL_POINTS.goldenBall, `golden ball: ${body.goldenBall}`);
    }
    if (body.goldenGlove && nameMatches(s.goldenGlove, body.goldenGlove)) {
      add(SPECIAL_POINTS.goldenGlove, `golden glove: ${body.goldenGlove}`);
    }
    for (const [g, code] of Object.entries(s.groupWinners ?? {})) {
      if (actualGroupWinners[g] === code) {
        add(SPECIAL_POINTS.groupWinner, `group ${g} winner: ${code}`);
      }
    }
    if (goalWinners.some((w) => w.user.toString() === uid) && goalShare > 0) {
      add(goalShare, `total goals: said ${s.totalGoals}, reality ${actualTotalGoals}`);
    }
    if (s.darkHorse) {
      let dhPoints = 0;
      let dhLabel = "";
      if (s.darkHorse === championCode) {
        dhPoints = SPECIAL_POINTS.darkHorse.champion;
        dhLabel = "won the whole thing";
      } else if (finalists.includes(s.darkHorse)) {
        dhPoints = SPECIAL_POINTS.darkHorse.final;
        dhLabel = "reached the final";
      } else if (sfTeams.includes(s.darkHorse)) {
        dhPoints = SPECIAL_POINTS.darkHorse.sf;
        dhLabel = "reached the semis";
      } else if (qfTeams.includes(s.darkHorse)) {
        dhPoints = SPECIAL_POINTS.darkHorse.qf;
        dhLabel = "reached the quarters";
      }
      if (dhPoints > 0) {
        add(dhPoints, `dark horse ${s.darkHorse} ${dhLabel}`);
        await awardBadge(uid, "dark_horse_whisperer");
      }
    }

    if (entries.length > 0) await Ledger.insertMany(entries);
  }

  return NextResponse.json({ ok: true, championCode, actualTotalGoals });
}
