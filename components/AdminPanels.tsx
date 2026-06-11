"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const inputCls =
  "rounded-lg bg-white/5 border border-white/10 px-3 py-2 outline-none focus:border-gold/60 transition-colors text-sm";
const selectCls = `${inputCls} [&>option]:bg-surface`;
const btnCls =
  "text-sm font-semibold px-4 py-2 rounded-md bg-gold text-background hover:opacity-90 transition-opacity disabled:opacity-40";

function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function run(url: string, body: unknown, okText: string) {
    setBusy(true);
    setMsg(null);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setMsg({ kind: "ok", text: okText });
      router.refresh();
    } else {
      setMsg({ kind: "err", text: data.error ?? "failed" });
    }
    setBusy(false);
    return res.ok;
  }

  return { busy, msg, run };
}

function Msg({ msg }: { msg: { kind: "ok" | "err"; text: string } | null }) {
  if (!msg) return null;
  return (
    <span className={`text-xs ${msg.kind === "ok" ? "text-pitch" : "text-danger"}`}>
      {msg.text}
    </span>
  );
}

// ---------- result entry ----------

export function AdminResultForm({
  matchNo,
  label,
  isKnockout,
  homeCode,
  awayCode,
  existing,
}: {
  matchNo: number;
  label: string;
  isKnockout: boolean;
  homeCode: string;
  awayCode: string;
  existing: { homeGoals: number; awayGoals: number; koWinner?: string } | null;
}) {
  const { busy, msg, run } = useAction();
  const [home, setHome] = useState(existing ? String(existing.homeGoals) : "");
  const [away, setAway] = useState(existing ? String(existing.awayGoals) : "");
  const [koWinner, setKoWinner] = useState(existing?.koWinner ?? "");

  const isDraw = home !== "" && home === away;

  async function settle() {
    await run(
      "/api/admin/result",
      {
        matchNo,
        homeGoals: Number(home),
        awayGoals: Number(away),
        koWinner: isKnockout && isDraw ? koWinner : undefined,
      },
      existing ? "re-settled" : "settled"
    );
  }

  return (
    <div className="glass px-4 py-3 flex flex-wrap items-center gap-3">
      <span className="text-sm min-w-0 flex-1 truncate">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          max={99}
          value={home}
          onChange={(e) => setHome(e.target.value)}
          className={`${inputCls} w-16 text-center tabular-nums`}
          placeholder={homeCode}
        />
        <span className="text-muted">–</span>
        <input
          type="number"
          min={0}
          max={99}
          value={away}
          onChange={(e) => setAway(e.target.value)}
          className={`${inputCls} w-16 text-center tabular-nums`}
          placeholder={awayCode}
        />
        {isKnockout && isDraw && (
          <select value={koWinner} onChange={(e) => setKoWinner(e.target.value)} className={selectCls}>
            <option value="">pens winner</option>
            <option value={homeCode}>{homeCode}</option>
            <option value={awayCode}>{awayCode}</option>
          </select>
        )}
        <button
          onClick={settle}
          disabled={busy || home === "" || away === "" || (isKnockout && isDraw && !koWinner)}
          className={btnCls}
        >
          {busy ? "..." : existing ? "amend" : "settle"}
        </button>
      </div>
      <Msg msg={msg} />
    </div>
  );
}

// ---------- bracket slot assignment ----------

export function AdminSlotForm({
  matchNo,
  side,
  slotText,
  teams,
}: {
  matchNo: number;
  side: "home" | "away";
  slotText: string;
  teams: { code: string; name: string }[];
}) {
  const { busy, msg, run } = useAction();
  const [teamCode, setTeamCode] = useState("");

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-muted font-mono w-40 truncate">
        m{matchNo} {side}: {slotText}
      </span>
      <select value={teamCode} onChange={(e) => setTeamCode(e.target.value)} className={selectCls}>
        <option value="">assign team</option>
        {teams.map((t) => (
          <option key={t.code} value={t.code}>
            {t.code} — {t.name}
          </option>
        ))}
      </select>
      <button
        onClick={() => run("/api/admin/slot", { matchNo, side, teamCode }, "assigned")}
        disabled={busy || !teamCode}
        className={btnCls}
      >
        set
      </button>
      <Msg msg={msg} />
    </div>
  );
}

// ---------- challenge / debate creation ----------

export function AdminPollCreate({ kind }: { kind: "challenge" | "debate" }) {
  const { busy, msg, run } = useAction();
  const [title, setTitle] = useState("");
  const [context, setContext] = useState("");
  const [options, setOptions] = useState("yes, no");
  const [points, setPoints] = useState(kind === "challenge" ? "10" : "15");
  const [locksAt, setLocksAt] = useState("");

  async function create() {
    const payload =
      kind === "challenge"
        ? {
            title,
            description: context,
            options: options.split(",").map((s) => s.trim()),
            points: Number(points),
            locksAt,
          }
        : {
            question: title,
            context,
            options: options.split(",").map((s) => s.trim()),
            points: Number(points),
            locksAt,
          };
    const ok = await run(`/api/admin/${kind}s`, payload, "created");
    if (ok) {
      setTitle("");
      setContext("");
    }
  }

  return (
    <div className="glass p-4 space-y-3">
      <h3 className="font-display font-bold text-sm">new {kind}</h3>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className={`${inputCls} w-full`}
        placeholder={kind === "challenge" ? "hat-trick scored today?" : "england exit on pens?"}
      />
      <input
        value={context}
        onChange={(e) => setContext(e.target.value)}
        className={`${inputCls} w-full`}
        placeholder="context (optional)"
      />
      <div className="flex flex-wrap gap-2">
        <input
          value={options}
          onChange={(e) => setOptions(e.target.value)}
          className={`${inputCls} flex-1 min-w-40`}
          placeholder="options, comma separated"
        />
        <input
          type="number"
          value={points}
          onChange={(e) => setPoints(e.target.value)}
          className={`${inputCls} w-20 text-center`}
          placeholder="pts"
        />
        <input
          type="datetime-local"
          value={locksAt}
          onChange={(e) => setLocksAt(e.target.value)}
          className={inputCls}
        />
        <button
          onClick={create}
          disabled={busy || !title || !locksAt}
          className={btnCls}
        >
          create
        </button>
      </div>
      <p className="text-[11px] text-muted">lock time uses your browser timezone.</p>
      <Msg msg={msg} />
    </div>
  );
}

export function AdminPollSettle({
  kind,
  id,
  title,
  options,
}: {
  kind: "challenge" | "debate";
  id: string;
  title: string;
  options: string[];
}) {
  const { busy, msg, run } = useAction();
  const [option, setOption] = useState("");

  async function settle() {
    const body =
      kind === "challenge"
        ? { correctOption: Number(option) }
        : { settledOption: Number(option) };
    await run(`/api/admin/${kind}s/${id}/settle`, body, "settled");
  }

  return (
    <div className="glass px-4 py-3 flex flex-wrap items-center gap-3">
      <span className="text-sm flex-1 min-w-0 truncate">{title}</span>
      <select value={option} onChange={(e) => setOption(e.target.value)} className={selectCls}>
        <option value="">verdict</option>
        {options.map((o, i) => (
          <option key={i} value={i}>
            {o}
          </option>
        ))}
      </select>
      <button onClick={settle} disabled={busy || option === ""} className={btnCls}>
        settle
      </button>
      <Msg msg={msg} />
    </div>
  );
}

// ---------- tournament awards / specials settle ----------

export function AdminSpecialsSettle({ disabled }: { disabled: boolean }) {
  const { busy, msg, run } = useAction();
  const [goldenBoot, setGoldenBoot] = useState("");
  const [goldenBall, setGoldenBall] = useState("");
  const [goldenGlove, setGoldenGlove] = useState("");

  return (
    <div className="glass p-4 space-y-3">
      <h3 className="font-display font-bold text-sm">settle the tournament specials</h3>
      <p className="text-[11px] text-muted">
        only after all 104 matches are settled. names match loosely (case/accents ignored,
        partial ok) — check the players&apos; spellings in the table below before settling.
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          value={goldenBoot}
          onChange={(e) => setGoldenBoot(e.target.value)}
          className={`${inputCls} flex-1 min-w-36`}
          placeholder="golden boot winner"
        />
        <input
          value={goldenBall}
          onChange={(e) => setGoldenBall(e.target.value)}
          className={`${inputCls} flex-1 min-w-36`}
          placeholder="golden ball winner"
        />
        <input
          value={goldenGlove}
          onChange={(e) => setGoldenGlove(e.target.value)}
          className={`${inputCls} flex-1 min-w-36`}
          placeholder="golden glove winner"
        />
        <button
          onClick={() =>
            run("/api/admin/specials", { goldenBoot, goldenBall, goldenGlove }, "specials settled")
          }
          disabled={busy || disabled}
          className={btnCls}
          title={disabled ? "tournament not finished yet" : ""}
        >
          settle all
        </button>
      </div>
      <Msg msg={msg} />
    </div>
  );
}
