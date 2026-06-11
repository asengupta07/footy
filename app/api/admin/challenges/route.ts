import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import Challenge from "@/models/Challenge";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "commissioner only" }, { status: 403 });

  let body: { title?: string; description?: string; options?: string[]; points?: number; locksAt?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const title = (body.title ?? "").trim();
  const options = (body.options ?? []).map((o) => o.trim()).filter(Boolean);
  const points = Number(body.points ?? 10);
  const locksAt = body.locksAt ? new Date(body.locksAt) : null;

  if (!title) return NextResponse.json({ error: "title required" }, { status: 400 });
  if (options.length < 2 || options.length > 6) {
    return NextResponse.json({ error: "2-6 options required" }, { status: 400 });
  }
  if (!Number.isInteger(points) || points < 1 || points > 100) {
    return NextResponse.json({ error: "points: 1-100" }, { status: 400 });
  }
  if (!locksAt || isNaN(locksAt.getTime()) || locksAt.getTime() <= Date.now()) {
    return NextResponse.json({ error: "lock time must be in the future" }, { status: 400 });
  }

  await dbConnect();
  await Challenge.create({
    title,
    description: (body.description ?? "").trim(),
    options,
    points,
    locksAt,
  });

  return NextResponse.json({ ok: true });
}
