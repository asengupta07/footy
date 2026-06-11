import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Team from "@/models/Team";
import Special from "@/models/Special";
import { SPECIALS_LOCK_ISO } from "@/lib/constants";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "log in first" }, { status: 401 });

  if (Date.now() >= new Date(SPECIALS_LOCK_ISO).getTime()) {
    return NextResponse.json(
      { error: "matchday 2 has started. specials are sealed." },
      { status: 403 }
    );
  }

  let body: {
    champion?: string;
    runnerUp?: string;
    goldenBoot?: string;
    goldenBall?: string;
    goldenGlove?: string;
    darkHorse?: string;
    totalGoals?: number;
    groupWinners?: Record<string, string>;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  await dbConnect();
  const teams = await Team.find().lean();
  const byCode = new Map(teams.map((t) => [t.code, t]));

  const champion = body.champion ?? "";
  const runnerUp = body.runnerUp ?? "";
  const darkHorse = body.darkHorse ?? "";

  for (const code of [champion, runnerUp, darkHorse]) {
    if (code && !byCode.has(code)) {
      return NextResponse.json({ error: `unknown team: ${code}` }, { status: 400 });
    }
  }
  if (darkHorse && !byCode.get(darkHorse)!.darkHorseEligible) {
    return NextResponse.json(
      { error: "that team is too mainstream to be a dark horse" },
      { status: 400 }
    );
  }
  if (champion && runnerUp && champion === runnerUp) {
    return NextResponse.json(
      { error: "champion and runner-up cannot be the same team" },
      { status: 400 }
    );
  }

  const totalGoals = Number(body.totalGoals ?? 0);
  if (!Number.isInteger(totalGoals) || totalGoals < 0 || totalGoals > 600) {
    return NextResponse.json({ error: "total goals: whole number 0-600" }, { status: 400 });
  }

  const groupWinners: Record<string, string> = {};
  for (const [group, code] of Object.entries(body.groupWinners ?? {})) {
    if (!code) continue;
    const team = byCode.get(code);
    if (!team || team.group !== group) {
      return NextResponse.json(
        { error: `${code} does not play in group ${group}` },
        { status: 400 }
      );
    }
    groupWinners[group] = code;
  }

  await Special.findOneAndUpdate(
    { user: session.uid },
    {
      $set: {
        champion,
        runnerUp,
        goldenBoot: (body.goldenBoot ?? "").trim().slice(0, 60),
        goldenBall: (body.goldenBall ?? "").trim().slice(0, 60),
        goldenGlove: (body.goldenGlove ?? "").trim().slice(0, 60),
        darkHorse,
        totalGoals,
        groupWinners,
      },
    },
    { upsert: true }
  );

  return NextResponse.json({ ok: true });
}
