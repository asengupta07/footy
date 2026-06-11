import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { getSession } from "@/lib/auth";
import User from "@/models/User";
import Match from "@/models/Match";
import Rivalry from "@/models/Rivalry";
import { RIVALRY_STAKES } from "@/lib/constants";
import { isMatchLocked } from "@/lib/format";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "log in first" }, { status: 401 });

  let body: { opponent?: string; matchNo?: number; stake?: number; trashTalk?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const opponentUsername = (body.opponent ?? "").toLowerCase().trim();
  const matchNo = Number(body.matchNo);
  const stake = Number(body.stake);

  if (!(RIVALRY_STAKES as readonly number[]).includes(stake)) {
    return NextResponse.json({ error: "stake must be 5/10/15/20/25" }, { status: 400 });
  }

  await dbConnect();
  const [opponent, match] = await Promise.all([
    User.findOne({ username: opponentUsername }).lean(),
    Match.findOne({ matchNo }).lean(),
  ]);

  if (!opponent) return NextResponse.json({ error: "no such player in the gc" }, { status: 404 });
  if (opponent._id.toString() === session.uid) {
    return NextResponse.json({ error: "you cannot beef yourself. seek help." }, { status: 400 });
  }
  if (!match) return NextResponse.json({ error: "no such match" }, { status: 404 });
  if (isMatchLocked(match.matchNo, match.kickoff)) {
    return NextResponse.json({ error: "betting is closed for that match" }, { status: 403 });
  }

  const existing = await Rivalry.findOne({
    matchNo,
    status: { $in: ["pending", "accepted"] },
    $or: [
      { challenger: session.uid, opponent: opponent._id },
      { challenger: opponent._id, opponent: session.uid },
    ],
  }).lean();
  if (existing) {
    return NextResponse.json(
      { error: "you two already have beef on this match" },
      { status: 409 }
    );
  }

  await Rivalry.create({
    challenger: session.uid,
    opponent: opponent._id,
    matchNo,
    stake,
    trashTalk: (body.trashTalk ?? "").trim().slice(0, 140),
  });

  return NextResponse.json({ ok: true });
}
