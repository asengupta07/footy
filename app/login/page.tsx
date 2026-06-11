"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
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

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="glass ticket-edge p-8">
          <p className="text-xs uppercase tracking-[0.3em] text-muted font-mono">matchday ticket</p>
          <h1 className="font-display text-4xl font-bold mt-2">
            <span className="text-grad-pitch">footy predz</span>
          </h1>
          <p className="text-muted mt-2 text-sm">welcome back. the table missed you.</p>

          <div className="my-6 border-t border-dashed border-white/15" />

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                className="w-full rounded-lg bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-pitch/60 transition-colors"
                placeholder="your handle"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                className="w-full rounded-lg bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-pitch/60 transition-colors"
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-danger text-sm">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-pitch text-background font-display font-bold py-3 hover:bg-pitch-dim transition-colors disabled:opacity-50"
            >
              {busy ? "checking the team sheet..." : "lock in"}
            </button>
          </form>

          <p className="text-sm text-muted mt-6 text-center">
            new to the gc app?{" "}
            <Link href="/join" className="text-pitch hover:underline">
              claim your spot
            </Link>
          </p>
        </div>
        <p className="text-center text-xs text-muted mt-4 font-mono">strictly for the footy gc.</p>
      </div>
    </main>
  );
}
