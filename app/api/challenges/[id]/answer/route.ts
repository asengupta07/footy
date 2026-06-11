import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Challenge from "@/models/Challenge";
import ChallengeEntry from "@/models/ChallengeEntry";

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
  const challenge = await Challenge.findById(id).lean().catch(() => null);
  if (!challenge) return NextResponse.json({ error: "no such challenge" }, { status: 404 });
  if (challenge.status !== "open" || Date.now() >= challenge.locksAt.getTime()) {
    return NextResponse.json({ error: "this one is locked. too slow." }, { status: 403 });
  }

  const option = Number(body.option);
  if (!Number.isInteger(option) || option < 0 || option >= challenge.options.length) {
    return NextResponse.json({ error: "invalid option" }, { status: 400 });
  }

  await ChallengeEntry.findOneAndUpdate(
    { user: session.uid, challenge: id },
    { $set: { option } },
    { upsert: true }
  );

  return NextResponse.json({ ok: true });
}
