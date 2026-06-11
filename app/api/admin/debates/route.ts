import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import Debate from "@/models/Debate";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "commissioner only" }, { status: 403 });

  let body: { question?: string; context?: string; options?: string[]; points?: number; locksAt?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const question = (body.question ?? "").trim();
  const options = (body.options ?? []).map((o) => o.trim()).filter(Boolean);
  const points = Number(body.points ?? 15);
  const locksAt = body.locksAt ? new Date(body.locksAt) : null;

  if (!question) return NextResponse.json({ error: "question required" }, { status: 400 });
  if (options.length < 2 || options.length > 4) {
    return NextResponse.json({ error: "2-4 options required" }, { status: 400 });
  }
  if (!Number.isInteger(points) || points < 1 || points > 100) {
    return NextResponse.json({ error: "points: 1-100" }, { status: 400 });
  }
  if (!locksAt || isNaN(locksAt.getTime()) || locksAt.getTime() <= Date.now()) {
    return NextResponse.json({ error: "lock time must be in the future" }, { status: 400 });
  }

  await dbConnect();
  await Debate.create({
    question,
    context: (body.context ?? "").trim(),
    options,
    points,
    locksAt,
  });

  return NextResponse.json({ ok: true });
}
