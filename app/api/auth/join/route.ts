import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import User from "@/models/User";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
  let body: { inviteCode?: string; username?: string; displayName?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const inviteCode = (body.inviteCode ?? "").trim();
  const username = (body.username ?? "").trim().toLowerCase();
  const displayName = (body.displayName ?? "").trim();
  const password = body.password ?? "";

  if (inviteCode.toLowerCase() !== (process.env.INVITE_CODE ?? "").toLowerCase()) {
    return NextResponse.json(
      { error: "wrong invite code. this app is strictly for the footy gc." },
      { status: 403 }
    );
  }
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return NextResponse.json(
      { error: "username: 3-20 chars, letters/numbers/underscores only" },
      { status: 400 }
    );
  }
  if (displayName.length < 2 || displayName.length > 30) {
    return NextResponse.json({ error: "display name: 2-30 chars" }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "password needs 6+ chars" }, { status: 400 });
  }

  await dbConnect();

  const taken = await User.findOne({ username }).lean();
  if (taken) {
    return NextResponse.json({ error: "username already claimed by someone in the gc" }, { status: 409 });
  }

  const user = await User.create({
    username,
    displayName,
    passwordHash: await bcrypt.hash(password, 10),
  });

  await createSession({
    uid: user._id.toString(),
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  });

  return NextResponse.json({ ok: true });
}
