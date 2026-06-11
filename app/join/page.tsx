"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function JoinPage() {
  const router = useRouter();
  const [inviteCode, setInviteCode] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inviteCode, username, displayName, password }),
    });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "something broke. try again.");
      setBusy(false);
    }
  }

  const inputCls =
    "w-full rounded-lg bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-pitch/60 transition-colors";

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="glass ticket-edge p-8">
          <p className="text-xs uppercase tracking-[0.3em] text-muted font-mono">season pass — 2026</p>
          <h1 className="font-display text-4xl font-bold mt-2">
            join <span className="text-grad-pitch">footy predz</span>
          </h1>
          <p className="text-muted mt-2 text-sm">
            invite only. if you do not have the code, you are not in the gc. simple as.
          </p>

          <div className="my-6 border-t border-dashed border-white/15" />

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">invite code</label>
              <input
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                required
                className={`${inputCls} font-mono tracking-widest`}
                placeholder="the secret"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                required
                minLength={3}
                maxLength={20}
                pattern="[a-z0-9_]+"
                title="letters, numbers, underscores"
                className={inputCls}
                placeholder="lowercase, no spaces"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">display name</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                minLength={2}
                maxLength={30}
                className={inputCls}
                placeholder="what the gc calls you"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                className={inputCls}
                placeholder="6+ chars"
              />
            </div>
            {error && <p className="text-danger text-sm">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-pitch text-background font-display font-bold py-3 hover:bg-pitch-dim transition-colors disabled:opacity-50"
            >
              {busy ? "printing your ticket..." : "claim my spot"}
            </button>
          </form>

          <p className="text-sm text-muted mt-6 text-center">
            already in?{" "}
            <Link href="/login" className="text-pitch hover:underline">
              log in
            </Link>
          </p>
        </div>
        <p className="text-center text-xs text-muted mt-4 font-mono">strictly for the footy gc.</p>
      </div>
    </main>
  );
}
