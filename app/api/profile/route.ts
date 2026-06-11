import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { getSession } from "@/lib/auth";
import User from "@/models/User";
import Team from "@/models/Team";
import UserBadge from "@/models/UserBadge";
import { GRADIENTS, BADGE_MAP, DEFAULT_TITLE } from "@/lib/constants";

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "log in first" }, { status: 401 });

  let body: {
    displayName?: string;
    bio?: string;
    avatarGradient?: string;
    bannerGradient?: string;
    favoriteTeam?: string;
    kitNumber?: number;
    title?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  await dbConnect();
  const user = await User.findById(session.uid);
  if (!user) return NextResponse.json({ error: "no such user" }, { status: 404 });

  if (body.displayName !== undefined) {
    const dn = body.displayName.trim();
    if (dn.length < 2 || dn.length > 30) {
      return NextResponse.json({ error: "display name: 2-30 chars" }, { status: 400 });
    }
    user.displayName = dn;
  }

  if (body.bio !== undefined) {
    user.profile.bio = body.bio.trim().slice(0, 140);
  }

  const gradientIds = new Set(GRADIENTS.map((g) => g.id));
  if (body.avatarGradient !== undefined) {
    if (!gradientIds.has(body.avatarGradient)) {
      return NextResponse.json({ error: "unknown gradient" }, { status: 400 });
    }
    user.profile.avatarGradient = body.avatarGradient;
  }
  if (body.bannerGradient !== undefined) {
    if (!gradientIds.has(body.bannerGradient)) {
      return NextResponse.json({ error: "unknown gradient" }, { status: 400 });
    }
    user.profile.bannerGradient = body.bannerGradient;
  }

  if (body.favoriteTeam !== undefined) {
    if (body.favoriteTeam === "") {
      user.profile.favoriteTeam = "";
    } else {
      const team = await Team.findOne({ code: body.favoriteTeam }).lean();
      if (!team) return NextResponse.json({ error: "unknown team" }, { status: 400 });
      user.profile.favoriteTeam = body.favoriteTeam;
    }
  }

  if (body.kitNumber !== undefined) {
    const kit = Number(body.kitNumber);
    if (!Number.isInteger(kit) || kit < 1 || kit > 99) {
      return NextResponse.json({ error: "kit number: 1-99" }, { status: 400 });
    }
    user.profile.kitNumber = kit;
  }

  if (body.title !== undefined) {
    // titles are earned: default, commissioner (admins), or any unlocked badge name
    const badges = await UserBadge.find({ user: session.uid }).lean();
    const allowed = new Set<string>([DEFAULT_TITLE]);
    if (user.role === "admin") allowed.add("commissioner");
    for (const b of badges) {
      const def = BADGE_MAP[b.badgeKey];
      if (def && !def.shame) allowed.add(def.name);
    }
    if (!allowed.has(body.title)) {
      return NextResponse.json(
        { error: "you have not earned that title yet" },
        { status: 400 }
      );
    }
    user.profile.title = body.title;
  }

  await user.save();
  return NextResponse.json({ ok: true });
}
