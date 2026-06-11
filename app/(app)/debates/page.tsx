import { dbConnect } from "@/lib/db";
import { getPolls } from "@/lib/polls";
import PollCard from "@/components/PollCard";

export const dynamic = "force-dynamic";

export default async function DebatesPage() {
  await dbConnect();
  const polls = await getPolls("debate");

  const open = polls.filter((p) => p.status === "open");
  const settled = polls.filter((p) => p.status === "settled");

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">debates</h1>
        <p className="text-muted text-sm mt-1">
          the gc&apos;s spiciest takes, settled by reality. pick a side, collect the points,
          quote-tweet your friends&apos; Ls forever.
        </p>
      </div>

      {open.length === 0 && settled.length === 0 ? (
        <div className="glass p-10 text-center text-muted">
          no debates open. suspiciously peaceful in here.
        </div>
      ) : (
        <div className="space-y-10">
          {open.length > 0 && (
            <section>
              <h2 className="text-xs uppercase tracking-[0.2em] text-muted font-mono mb-3">
                the floor is open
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
                history has spoken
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
