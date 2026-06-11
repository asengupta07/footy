import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import Match from "@/models/Match";
import Team from "@/models/Team";

// manual bracket slot assignment — third-place qualifiers and commissioner overrides
export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "commissioner only" }, { status: 403 });

  let body: { matchNo?: number; side?: "home" | "away"; teamCode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const matchNo = Number(body.matchNo);
  const { side, teamCode } = body;
  if (!Number.isInteger(matchNo) || (side !== "home" && side !== "away") || !teamCode) {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  await dbConnect();
  const [match, team] = await Promise.all([
    Match.findOne({ matchNo }),
    Team.findOne({ code: teamCode }).lean(),
  ]);
  if (!match) return NextResponse.json({ error: "no such match" }, { status: 404 });
  if (!team) return NextResponse.json({ error: "no such team" }, { status: 404 });
  if (match.status === "finished") {
    return NextResponse.json({ error: "match already settled" }, { status: 400 });
  }

  if (side === "home") match.home = teamCode;
  else match.away = teamCode;
  await match.save();

  return NextResponse.json({ ok: true });
}
