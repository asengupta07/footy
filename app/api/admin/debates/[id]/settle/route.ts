import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import Debate from "@/models/Debate";
import DebateVote from "@/models/DebateVote";
import Ledger from "@/models/Ledger";
import { evaluateBadges } from "@/lib/badges";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "commissioner only" }, { status: 403 });

  const { id } = await ctx.params;
  let body: { settledOption?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  await dbConnect();
  const debate = await Debate.findById(id).catch(() => null);
  if (!debate) return NextResponse.json({ error: "no such debate" }, { status: 404 });

  const settledOption = Number(body.settledOption);
  if (
    !Number.isInteger(settledOption) ||
    settledOption < 0 ||
    settledOption >= debate.options.length
  ) {
    return NextResponse.json({ error: "invalid option" }, { status: 400 });
  }

  debate.status = "settled";
  debate.settledOption = settledOption;
  await debate.save();

  await Ledger.deleteMany({ source: "debate", refId: id });
  const winners = await DebateVote.find({ debate: id, option: settledOption }).lean();
  if (winners.length > 0) {
    await Ledger.insertMany(
      winners.map((w) => ({
        user: w.user,
        source: "debate" as const,
        refId: id,
        points: debate.points,
        label: `debate won: ${debate.question}`,
        phase: "bonus" as const,
      }))
    );
  }

  await evaluateBadges();

  return NextResponse.json({ ok: true, winners: winners.length });
}
