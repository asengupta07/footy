"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GRADIENTS } from "@/lib/constants";

export interface ProfileEditorValues {
  displayName: string;
  bio: string;
  avatarGradient: string;
  bannerGradient: string;
  favoriteTeam: string;
  kitNumber: number;
  title: string;
}

function GradientPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-wider text-muted mb-2">{label}</label>
      <div className="flex flex-wrap gap-2">
        {GRADIENTS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => onChange(g.id)}
            title={g.name}
            className={`w-9 h-9 rounded-full border-2 transition-transform hover:scale-110 ${
              value === g.id ? "border-pitch scale-110" : "border-transparent"
            }`}
            style={{ background: `linear-gradient(135deg, ${g.from}, ${g.to})` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function ProfileEditor({
  initial,
  teams,
  titles,
}: {
  initial: ProfileEditorValues;
  teams: { code: string; name: string; flag: string }[];
  titles: string[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [v, setV] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");

  function set<K extends keyof ProfileEditorValues>(key: K, value: ProfileEditorValues[K]) {
    setV((prev) => ({ ...prev, [key]: value }));
    setState("idle");
  }

  async function save() {
    setState("saving");
    setError("");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(v),
    });
    if (res.ok) {
      setState("saved");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "save failed");
      setState("error");
    }
  }

  const inputCls =
    "w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 outline-none focus:border-pitch/60 transition-colors text-sm";
  const selectCls = `${inputCls} [&>option]:bg-surface`;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-sm font-semibold px-4 py-2 rounded-md border border-white/15 text-muted hover:text-pitch hover:border-pitch/50 transition-colors"
      >
        customise my whole vibe
      </button>
    );
  }

  return (
    <div className="glass p-5 space-y-5 w-full">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-lg">drip settings</h2>
        <button onClick={() => setOpen(false)} className="text-xs text-muted hover:text-foreground">
          close
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">
            display name
          </label>
          <input
            value={v.displayName}
            onChange={(e) => set("displayName", e.target.value)}
            minLength={2}
            maxLength={30}
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">
            title
          </label>
          <select
            value={v.title}
            onChange={(e) => set("title", e.target.value)}
            className={selectCls}
          >
            {titles.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-muted mt-1">earn badges to unlock more titles.</p>
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">bio</label>
        <input
          value={v.bio}
          onChange={(e) => set("bio", e.target.value)}
          maxLength={140}
          className={inputCls}
          placeholder="140 chars of pure aura"
        />
      </div>

      <GradientPicker
        label="avatar gradient"
        value={v.avatarGradient}
        onChange={(id) => set("avatarGradient", id)}
      />
      <GradientPicker
        label="banner gradient"
        value={v.bannerGradient}
        onChange={(id) => set("bannerGradient", id)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">
            the team you suffer for
          </label>
          <select
            value={v.favoriteTeam}
            onChange={(e) => set("favoriteTeam", e.target.value)}
            className={selectCls}
          >
            <option value="">no allegiance (coward)</option>
            {teams.map((t) => (
              <option key={t.code} value={t.code}>
                {t.flag} {t.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-muted mb-1.5">
            kit number
          </label>
          <input
            type="number"
            min={1}
            max={99}
            value={v.kitNumber}
            onChange={(e) => set("kitNumber", Number(e.target.value))}
            className={`${inputCls} max-w-24 tabular-nums`}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {error && <span className="text-danger text-sm">{error}</span>}
        {state === "saved" && <span className="text-pitch text-sm ticker-pop">drip updated</span>}
        <button
          onClick={save}
          disabled={state === "saving"}
          className="rounded-lg bg-pitch text-background font-display font-bold px-5 py-2.5 hover:bg-pitch-dim transition-colors disabled:opacity-50"
        >
          {state === "saving" ? "saving..." : "save"}
        </button>
      </div>
    </div>
  );
}
