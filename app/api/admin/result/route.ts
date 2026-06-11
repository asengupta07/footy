import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { settleMatch } from "@/lib/settle";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "commissioner only" }, { status: 403 });

  let body: { matchNo?: number; homeGoals?: number; awayGoals?: number; koWinner?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const matchNo = Number(body.matchNo);
  const homeGoals = Number(body.homeGoals);
  const awayGoals = Number(body.awayGoals);
  if (
    !Number.isInteger(matchNo) ||
    !Number.isInteger(homeGoals) ||
    !Number.isInteger(awayGoals) ||
    homeGoals < 0 ||
    awayGoals < 0
  ) {
    return NextResponse.json({ error: "invalid result" }, { status: 400 });
  }

  await dbConnect();
  try {
    await settleMatch(matchNo, { homeGoals, awayGoals, koWinner: body.koWinner });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "settle failed" },
      { status: 400 }
    );
  }
  return NextResponse.json({ ok: true });
}
