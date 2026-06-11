import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Debate from "@/models/Debate";
import DebateVote from "@/models/DebateVote";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "log in first" }, { status: 401 });

  const { id } = await ctx.params;
  let body: { option?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  await dbConnect();
  const debate = await Debate.findById(id).lean().catch(() => null);
  if (!debate) return NextResponse.json({ error: "no such debate" }, { status: 404 });
  if (debate.status !== "open" || Date.now() >= debate.locksAt.getTime()) {
    return NextResponse.json({ error: "debate closed. the takes are in." }, { status: 403 });
  }

  const option = Number(body.option);
  if (!Number.isInteger(option) || option < 0 || option >= debate.options.length) {
    return NextResponse.json({ error: "invalid option" }, { status: 400 });
  }

  await DebateVote.findOneAndUpdate(
    { user: session.uid, debate: id },
    { $set: { option } },
    { upsert: true }
  );

  return NextResponse.json({ ok: true });
}
