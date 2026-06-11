import { getSession } from "@/lib/auth";
import Challenge from "@/models/Challenge";
import ChallengeEntry from "@/models/ChallengeEntry";
import Debate from "@/models/Debate";
import DebateVote from "@/models/DebateVote";
import User from "@/models/User";
import type { PollView } from "@/components/PollCard";

// builds serializable poll views for challenges or debates; vote details only
// leak once the poll is locked
export async function getPolls(kind: "challenge" | "debate"): Promise<PollView[]> {
  const session = (await getSession())!;

  const [docs, votes, users] = await Promise.all([
    kind === "challenge"
      ? Challenge.find().sort({ status: 1, locksAt: 1 }).lean()
      : Debate.find().sort({ status: 1, locksAt: 1 }).lean(),
    kind === "challenge" ? ChallengeEntry.find().lean() : DebateVote.find().lean(),
    User.find().lean(),
  ]);

  const nameByUid = new Map(users.map((u) => [u._id.toString(), u.displayName]));

  return docs.map((d) => {
    const id = d._id.toString();
    const docVotes = votes.filter((v) => {
      const ref = "challenge" in v ? v.challenge : v.debate;
      return ref.toString() === id;
    });
    const mine = docVotes.find((v) => v.user.toString() === session.uid);
    const locked = d.status === "settled" || Date.now() >= d.locksAt.getTime();

    const counts = locked
      ? d.options.map((_, i) => docVotes.filter((v) => v.option === i).length)
      : null;
    const voters = locked
      ? docVotes.map((v) => ({
          option: v.option,
          name: nameByUid.get(v.user.toString()) ?? "?",
        }))
      : null;

    const correctOption =
      "correctOption" in d
        ? (d.correctOption ?? null)
        : "settledOption" in d
          ? (d.settledOption ?? null)
          : null;

    return {
      id,
      kind,
      title: "title" in d ? d.title : d.question,
      context: "description" in d ? d.description : d.context,
      options: d.options,
      points: d.points,
      locksAt: d.locksAt.toISOString(),
      status: d.status,
      correctOption: d.status === "settled" ? correctOption : null,
      myOption: mine ? mine.option : null,
      counts,
      voters,
    };
  });
}
