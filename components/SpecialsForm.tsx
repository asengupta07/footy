"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SPECIAL_POINTS } from "@/lib/constants";

export interface TeamOption {
  code: string;
  name: string;
  flag: string;
  group: string;
  darkHorseEligible: boolean;
}

export interface SpecialValues {
  champion: string;
  runnerUp: string;
  goldenBoot: string;
  goldenBall: string;
  goldenGlove: string;
  darkHorse: string;
  totalGoals: number;
  groupWinners: Record<string, string>;
}

const selectCls =
  "w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 outline-none focus:border-pitch/60 transition-colors text-sm [&>option]:bg-surface";
const inputCls =
  "w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 outline-none focus:border-pitch/60 transition-colors text-sm";

function TeamSelect({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (code: string) => void;
  options: TeamOption[];
  placeholder: string;
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
      <option value="">{placeholder}</option>
      {options.map((t) => (
        <option key={t.code} value={t.code}>
          {t.flag} {t.name}
        </option>
      ))}
    </select>
  );
}

export default function SpecialsForm({
  teams,
  initial,
}: {
  teams: TeamOption[];
  initial: SpecialValues;
}) {
  const router = useRouter();
  const [v, setV] = useState<SpecialValues>(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");

  const groups = [...new Set(teams.map((t) => t.group))].sort();
  const darkHorses = teams.filter((t) => t.darkHorseEligible);

  function set<K extends keyof SpecialValues>(key: K, value: SpecialValues[K]) {
    setV((prev) => ({ ...prev, [key]: value }));
    setState("idle");
  }

  async function save() {
    setState("saving");
    setError("");
    const res = await fetch("/api/specials", {
      method: "POST",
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

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass p-5">
          <label className="block text-xs uppercase tracking-wider text-muted mb-2">
            world champion <span className="text-gold">+{SPECIAL_POINTS.champion}</span>
          </label>
          <TeamSelect
            value={v.champion}
            onChange={(c) => set("champion", c)}
            options={teams}
            placeholder="who lifts it?"
          />
        </div>
        <div className="glass p-5">
          <label className="block text-xs uppercase tracking-wider text-muted mb-2">
            beaten finalist <span className="text-gold">+{SPECIAL_POINTS.runnerUp}</span>
          </label>
          <TeamSelect
            value={v.runnerUp}
            onChange={(c) => set("runnerUp", c)}
            options={teams}
            placeholder="who reaches the final and folds?"
          />
        </div>
      </div>

      <div className="glass p-5 border-vio/30">
        <label className="block text-xs uppercase tracking-wider text-muted mb-1">
          dark horse <span className="text-vio">up to +{SPECIAL_POINTS.darkHorse.champion}</span>
        </label>
        <p className="text-xs text-muted mb-3">
          pick an outsider. quarters +{SPECIAL_POINTS.darkHorse.qf}, semis +
          {SPECIAL_POINTS.darkHorse.sf}, final +{SPECIAL_POINTS.darkHorse.final}, glory +
          {SPECIAL_POINTS.darkHorse.champion}. the favourites are not on this list.
        </p>
        <TeamSelect
          value={v.darkHorse}
          onChange={(c) => set("darkHorse", c)}
          options={darkHorses}
          placeholder="your believe-in-something pick"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {(
          [
            ["goldenBoot", "golden boot", SPECIAL_POINTS.goldenBoot, "top scorer"],
            ["goldenBall", "golden ball", SPECIAL_POINTS.goldenBall, "best player"],
            ["goldenGlove", "golden glove", SPECIAL_POINTS.goldenGlove, "best keeper"],
          ] as const
        ).map(([key, label, pts, hint]) => (
          <div key={key} className="glass p-5">
            <label className="block text-xs uppercase tracking-wider text-muted mb-2">
              {label} <span className="text-gold">+{pts}</span>
            </label>
            <input
              value={v[key]}
              onChange={(e) => set(key, e.target.value)}
              className={inputCls}
              placeholder={hint}
              maxLength={60}
            />
          </div>
        ))}
      </div>

      <div className="glass p-5">
        <label className="block text-xs uppercase tracking-wider text-muted mb-2">
          total tournament goals <span className="text-gold">+{SPECIAL_POINTS.totalGoals}</span>{" "}
          <span className="text-muted normal-case">(closest wins, all 104 games)</span>
        </label>
        <input
          type="number"
          min={0}
          max={600}
          value={v.totalGoals || ""}
          onChange={(e) => set("totalGoals", Number(e.target.value))}
          className={`${inputCls} max-w-40 tabular-nums`}
          placeholder="e.g. 172"
        />
      </div>

      <div className="glass p-5">
        <label className="block text-xs uppercase tracking-wider text-muted mb-1">
          group winners <span className="text-gold">+{SPECIAL_POINTS.groupWinner} each</span>
        </label>
        <p className="text-xs text-muted mb-3">twelve groups. twelve free points if you are him.</p>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {groups.map((g) => (
            <div key={g}>
              <span className="block text-[11px] font-mono text-muted mb-1">group {g}</span>
              <TeamSelect
                value={v.groupWinners[g] ?? ""}
                onChange={(c) => set("groupWinners", { ...v.groupWinners, [g]: c })}
                options={teams.filter((t) => t.group === g)}
                placeholder="—"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {error && <span className="text-danger text-sm">{error}</span>}
        {state === "saved" && <span className="text-pitch text-sm ticker-pop">sealed</span>}
        <button
          onClick={save}
          disabled={state === "saving"}
          className="rounded-lg bg-pitch text-background font-display font-bold px-6 py-3 hover:bg-pitch-dim transition-colors disabled:opacity-50"
        >
          {state === "saving" ? "sealing the envelope..." : "save my specials"}
        </button>
      </div>
    </div>
  );
}
