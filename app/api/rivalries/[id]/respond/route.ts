import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Match from "@/models/Match";
import Rivalry from "@/models/Rivalry";
import { isMatchLocked } from "@/lib/format";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "log in first" }, { status: 401 });

  const { id } = await ctx.params;
  let body: { action?: "accept" | "decline" };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  if (body.action !== "accept" && body.action !== "decline") {
    return NextResponse.json({ error: "action must be accept or decline" }, { status: 400 });
  }

  await dbConnect();
  const rivalry = await Rivalry.findById(id).catch(() => null);
  if (!rivalry) return NextResponse.json({ error: "no such rivalry" }, { status: 404 });
  if (rivalry.opponent.toString() !== session.uid) {
    return NextResponse.json({ error: "this beef is not yours to answer" }, { status: 403 });
  }
  if (rivalry.status !== "pending") {
    return NextResponse.json({ error: "already answered" }, { status: 400 });
  }

  const match = await Match.findOne({ matchNo: rivalry.matchNo }).lean();
  if (!match || isMatchLocked(match.matchNo, match.kickoff)) {
    rivalry.status = "void";
    await rivalry.save();
    return NextResponse.json({ error: "too late, betting closed. beef voided." }, { status: 403 });
  }

  rivalry.status = body.action === "accept" ? "accepted" : "declined";
  await rivalry.save();

  return NextResponse.json({ ok: true });
}
