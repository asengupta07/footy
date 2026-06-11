import { dbConnect } from "@/lib/db";
import { getPolls } from "@/lib/polls";
import PollCard from "@/components/PollCard";

export const dynamic = "force-dynamic";

export default async function ChallengesPage() {
  await dbConnect();
  const polls = await getPolls("challenge");

  const open = polls.filter((p) => p.status === "open");
  const settled = polls.filter((p) => p.status === "settled");

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">challenges</h1>
        <p className="text-muted text-sm mt-1">
          random side quests from the commissioner. quick points if you know ball.
        </p>
      </div>

      {open.length === 0 && settled.length === 0 ? (
        <div className="glass p-10 text-center text-muted">
          no challenges live right now. the commissioner is cooking.
        </div>
      ) : (
        <div className="space-y-10">
          {open.length > 0 && (
            <section>
              <h2 className="text-xs uppercase tracking-[0.2em] text-muted font-mono mb-3">
                live now
              </h2>
              <div className="grid gap-4 lg:grid-cols-2">
                {open.map((p) => (
                  <PollCard key={p.id} poll={p} />
                ))}
              </div>
            </section>
          )}
          {settled.length > 0 && (
            <section>
              <h2 className="text-xs uppercase tracking-[0.2em] text-muted font-mono mb-3">
                settled
              </h2>
              <div className="grid gap-4 lg:grid-cols-2">
                {settled.map((p) => (
                  <PollCard key={p.id} poll={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
