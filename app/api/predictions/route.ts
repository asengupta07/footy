import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Match from "@/models/Match";
import Prediction from "@/models/Prediction";
import { bankerScope } from "@/lib/scoring";
import { isMatchLocked } from "@/lib/format";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "log in first" }, { status: 401 });

  let body: {
    matchNo?: number;
    homeGoals?: number;
    awayGoals?: number;
    koPick?: "home" | "away";
    isBanker?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const { matchNo } = body;
  const homeGoals = Number(body.homeGoals);
  const awayGoals = Number(body.awayGoals);
  const isBanker = Boolean(body.isBanker);

  if (
    !matchNo ||
    !Number.isInteger(homeGoals) ||
    !Number.isInteger(awayGoals) ||
    homeGoals < 0 ||
    awayGoals < 0 ||
    homeGoals > 99 ||
    awayGoals > 99
  ) {
    return NextResponse.json({ error: "invalid scoreline" }, { status: 400 });
  }

  await dbConnect();
  const match = await Match.findOne({ matchNo }).lean();
  if (!match) return NextResponse.json({ error: "no such match" }, { status: 404 });

  if (match.status === "finished" || isMatchLocked(match.matchNo, match.kickoff)) {
    return NextResponse.json(
      { error: "too late. the betting deadline has passed." },
      { status: 403 }
    );
  }

  const isKnockout = match.stage !== "group";
  let koPick: "home" | "away" | undefined;
  if (isKnockout && homeGoals === awayGoals) {
    if (body.koPick !== "home" && body.koPick !== "away") {
      return NextResponse.json(
        { error: "draw predicted in a knockout — pick who advances" },
        { status: 400 }
      );
    }
    koPick = body.koPick;
  }

  const scope = bankerScope(match.stage, match.matchday);

  if (isBanker) {
    // the armband is committed once its match kicks off — no moving it after the fact
    const current = await Prediction.findOne({
      user: session.uid,
      bankerScope: scope,
      isBanker: true,
      matchNo: { $ne: matchNo },
    }).lean();
    if (current) {
      const bankerMatch = await Match.findOne({ matchNo: current.matchNo }).lean();
      if (
        bankerMatch &&
        isMatchLocked(bankerMatch.matchNo, bankerMatch.kickoff)
      ) {
        return NextResponse.json(
          { error: "your armband for this round is already locked. it stays there." },
          { status: 403 }
        );
      }
      await Prediction.updateMany(
        { user: session.uid, bankerScope: scope },
        { $set: { isBanker: false } }
      );
    }
  }

  const fields = { homeGoals, awayGoals, isBanker, bankerScope: scope };
  const update = koPick
    ? { $set: { ...fields, koPick } }
    : { $set: fields, $unset: { koPick: 1 } };

  await Prediction.findOneAndUpdate({ user: session.uid, matchNo }, update, {
    upsert: true,
    new: true,
  });

  return NextResponse.json({ ok: true });
}
