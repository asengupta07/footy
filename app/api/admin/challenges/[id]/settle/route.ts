import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import Challenge from "@/models/Challenge";
import ChallengeEntry from "@/models/ChallengeEntry";
import Ledger from "@/models/Ledger";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "commissioner only" }, { status: 403 });

  const { id } = await ctx.params;
  let body: { correctOption?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  await dbConnect();
  const challenge = await Challenge.findById(id).catch(() => null);
  if (!challenge) return NextResponse.json({ error: "no such challenge" }, { status: 404 });

  const correctOption = Number(body.correctOption);
  if (
    !Number.isInteger(correctOption) ||
    correctOption < 0 ||
    correctOption >= challenge.options.length
  ) {
    return NextResponse.json({ error: "invalid correct option" }, { status: 400 });
  }

  challenge.status = "settled";
  challenge.correctOption = correctOption;
  await challenge.save();

  // idempotent rescore
  await Ledger.deleteMany({ source: "challenge", refId: id });
  const winners = await ChallengeEntry.find({ challenge: id, option: correctOption }).lean();
  if (winners.length > 0) {
    await Ledger.insertMany(
      winners.map((w) => ({
        user: w.user,
        source: "challenge" as const,
        refId: id,
        points: challenge.points,
        label: `challenge won: ${challenge.title}`,
        phase: "bonus" as const,
      }))
    );
  }

  return NextResponse.json({ ok: true, winners: winners.length });
}
