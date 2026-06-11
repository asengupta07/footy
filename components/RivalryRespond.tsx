"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RivalryRespond({ rivalryId }: { rivalryId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function respond(action: "accept" | "decline") {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/rivalries/${rivalryId}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "failed");
      setBusy(false);
      router.refresh();
    }
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-danger text-xs">{error}</span>}
      <button
        onClick={() => respond("accept")}
        disabled={busy}
        className="text-xs font-semibold px-3 py-1.5 rounded-md bg-pitch text-background hover:bg-pitch-dim transition-colors disabled:opacity-50"
      >
        run it
      </button>
      <button
        onClick={() => respond("decline")}
        disabled={busy}
        className="text-xs font-semibold px-3 py-1.5 rounded-md border border-white/15 text-muted hover:text-danger hover:border-danger/50 transition-colors disabled:opacity-50"
      >
        duck it
      </button>
    </div>
  );
}
