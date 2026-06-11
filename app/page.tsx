import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Match from "@/models/Match";
import Team from "@/models/Team";
import { buildTeamMap } from "@/lib/views";
import { formatKickoff, slotLabel } from "@/lib/format";
import Landing from "@/components/landing/Landing";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  // real fixtures for the stadium ticker — the landing should never die if the db does
  let ticker: string[] = [];
  try {
    await dbConnect();
    const [matches, teams] = await Promise.all([
      Match.find({ status: "scheduled" }).sort({ kickoff: 1 }).limit(14).lean(),
      Team.find().lean(),
    ]);
    const teamMap = buildTeamMap(teams);
    ticker = matches.map((m) => {
      const h = teamMap[m.home]?.code ?? slotLabel(m.home);
      const a = teamMap[m.away]?.code ?? slotLabel(m.away);
      return `${h} v ${a} · ${formatKickoff(m.kickoff)} IST`;
    });
  } catch {
    ticker = [];
  }
  if (ticker.length === 0) {
    ticker = [
      "104 fixtures",
      "12 groups",
      "48 teams",
      "one table",
      "zero mercy",
      "strictly the footy gc",
    ];
  }

  return <Landing ticker={ticker} />;
}
