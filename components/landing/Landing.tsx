"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";

/* ---------------------------------- motion ---------------------------------- */

const fadeUp = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

const wordmarkContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.2 } },
};

const wordmarkLetter: Variants = {
  hidden: { opacity: 0, y: 44, rotate: 4, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    rotate: 0,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 230, damping: 24 },
  },
};

const rowsContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};

const row: Variants = {
  hidden: { opacity: 0, x: -18 },
  show: { opacity: 1, x: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

/* ----------------------------- hero scenography ----------------------------- */

function PitchLines() {
  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <g stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" fill="none">
        <line x1="0" y1="400" x2="1200" y2="400" />
        <circle cx="600" cy="400" r="240" />
        <circle cx="600" cy="400" r="4" fill="rgba(255,255,255,0.1)" stroke="none" />
        {/* penalty boxes bleeding off the top and bottom */}
        <rect x="330" y="-160" width="540" height="280" />
        <rect x="430" y="-100" width="340" height="160" />
        <path d="M 480 120 A 130 130 0 0 0 720 120" />
        <rect x="330" y="680" width="540" height="280" />
        <rect x="430" y="740" width="340" height="160" />
        <path d="M 480 680 A 130 130 0 0 1 720 680" />
      </g>
    </svg>
  );
}

function Floodlights() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      <div
        className="drift absolute -top-48 left-[-10vw] w-[120vw] h-[520px]"
        style={{
          background:
            "radial-gradient(ellipse at center top, rgba(0,255,135,0.13), transparent 62%)",
        }}
      />
      <div
        className="drift absolute -top-24 -left-40 w-[640px] h-[480px]"
        style={{
          background: "radial-gradient(circle, rgba(167,139,250,0.1), transparent 65%)",
          animationDelay: "-3s",
        }}
      />
      <div
        className="drift absolute top-1/3 -right-48 w-[700px] h-[560px]"
        style={{
          background: "radial-gradient(circle, rgba(255,201,77,0.07), transparent 65%)",
          animationDelay: "-6s",
        }}
      />
    </div>
  );
}

function Wordmark({ word, accent }: { word: string; accent?: boolean }) {
  return (
    <span className="block whitespace-nowrap">
      {word.split("").map((ch, i) => (
        <motion.span
          key={i}
          variants={wordmarkLetter}
          className={`inline-block ${accent ? "text-grad-pitch" : "text-foreground"}`}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

function Ticker({ items }: { items: string[] }) {
  const loop = [...items, ...items];
  return (
    <div className="border-y border-white/8 bg-background/60 backdrop-blur overflow-hidden">
      <div className="marquee-track py-2.5">
        {loop.map((item, i) => (
          <span
            key={i}
            className="shrink-0 px-6 text-[11px] font-mono uppercase tracking-[0.18em] text-muted flex items-center gap-6"
          >
            <span className="text-pitch/70">◆</span>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------- artifacts ---------------------------------- */

function PredictionSlip() {
  return (
    <div className="relative max-w-sm mx-auto">
      {/* the slip underneath, peeking out */}
      <div
        className="absolute inset-0 rounded-xl rotate-[4deg] translate-y-3 opacity-50"
        style={{ background: "#d9d2bf" }}
        aria-hidden
      />
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -5 }}
        whileInView={{ opacity: 1, y: 0, rotate: -2 }}
        viewport={{ once: true, margin: "-80px" }}
        whileHover={{ rotate: 0, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
        className="relative rounded-xl px-6 pt-6 pb-5 font-mono shadow-[0_30px_70px_-20px_rgba(0,0,0,0.8),0_0_50px_-10px_rgba(255,201,77,0.15)]"
        style={{ background: "#f4efe2", color: "#19170f" }}
      >
        <div className="flex items-baseline justify-between text-[10px] tracking-[0.2em] uppercase opacity-70">
          <span className="font-bold">footy predz</span>
          <span>matchday slip · no. 104</span>
        </div>

        <div className="my-4 border-t border-dashed border-black/25" />

        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] opacity-60">
          <span>the final · estadio azteca</span>
          <span className="font-bold text-[#b3261e]">×3 stage</span>
        </div>

        <div className="mt-3 flex items-center justify-center gap-4 font-display">
          <span className="text-3xl font-bold tracking-tight">ARG</span>
          <span className="text-4xl font-bold tabular-nums">3–2</span>
          <span className="text-3xl font-bold tracking-tight">FRA</span>
        </div>
        <p className="text-center text-[10px] uppercase tracking-[0.2em] mt-1.5 opacity-60">
          your call, sealed at kickoff
        </p>

        <div className="mt-4 flex items-center justify-center">
          <span className="bg-[#19170f] text-[#f4efe2] text-[10px] uppercase tracking-[0.18em] px-3 py-1.5 rounded-full font-bold">
            (C) banker applied — everything ×2
          </span>
        </div>

        {/* tear line with punch-hole notches on the card edges */}
        <div className="relative -mx-6 my-4">
          <div className="border-t border-dashed border-black/25 mx-5" />
          <span className="absolute left-[-10px] top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-background" />
          <span className="absolute right-[-10px] top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-background" />
        </div>

        <div className="flex items-center justify-between text-sm font-bold">
          <span className="uppercase tracking-wider text-[11px] opacity-70">if it lands</span>
          <span className="text-lg">+78 pts</span>
        </div>

        <div className="barcode h-10 mt-4 opacity-80" style={{ color: "#19170f" }} />
        <p className="text-center text-[9px] uppercase tracking-[0.25em] mt-2 opacity-50">
          locks at kickoff · no take-backs
        </p>
      </motion.div>
    </div>
  );
}

const RECEIPT_LINES: { label: string; pts: string; loss?: boolean }[] = [
  { label: "m6 · BRA 2-0 MAR · exact score", pts: "+10" },
  { label: "m12 · banker hit (C) ×2", pts: "+20" },
  { label: "m17 · FRA 4-1 SEN · right result", pts: "+4" },
  { label: "beef lost vs the gc", pts: "-10", loss: true },
  { label: "badge: on a heater", pts: "+5" },
  { label: "debate won: pens, obviously", pts: "+15" },
];

function Receipt() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: 3 }}
      whileInView={{ opacity: 1, y: 0, rotate: 1.5 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ type: "spring", stiffness: 150, damping: 18 }}
      className="max-w-[300px] mx-auto"
    >
      <div
        className="rounded-t-md px-5 pt-5 pb-4 font-mono text-[11px] shadow-[0_30px_60px_-18px_rgba(0,0,0,0.8)]"
        style={{ background: "#f4efe2", color: "#19170f" }}
      >
        <p className="text-center font-bold tracking-[0.2em] uppercase text-[10px]">
          footy predz
        </p>
        <p className="text-center tracking-[0.2em] uppercase text-[9px] opacity-60 mt-0.5">
          points receipt · kept forever
        </p>
        <div className="my-3 border-t border-dashed border-black/25" />
        <div className="space-y-1.5">
          {RECEIPT_LINES.map((l) => (
            <div key={l.label} className="flex justify-between gap-3">
              <span className="opacity-75">{l.label}</span>
              <span className={`font-bold ${l.loss ? "text-[#b3261e]" : ""}`}>{l.pts}</span>
            </div>
          ))}
        </div>
        <div className="my-3 border-t border-dashed border-black/25" />
        <div className="flex justify-between font-bold text-[12px]">
          <span className="uppercase tracking-wider">running total</span>
          <span>247</span>
        </div>
        <p className="text-center text-[9px] uppercase tracking-[0.22em] opacity-50 mt-3">
          screenshots encouraged
        </p>
      </div>
      <div className="tear-bottom" style={{ ["--paper" as string]: "#f4efe2" }} />
    </motion.div>
  );
}

const TABLE_ROWS = [
  { rank: 1, name: "you (obviously)", pts: 247, move: 2, grad: "linear-gradient(135deg,#ffc94d,#ff5d73)", tag: "the goat (for now)" },
  { rank: 2, name: "the xG guy", pts: 239, move: -1, grad: "linear-gradient(135deg,#00ff87,#0061ff)" },
  { rank: 3, name: "captain hindsight", pts: 221, move: 0, grad: "linear-gradient(135deg,#a78bfa,#00ff87)" },
  { rank: 4, name: "wrong since 2014", pts: 188, move: 1, grad: "linear-gradient(135deg,#22d3ee,#0061ff)" },
  { rank: 5, name: "still backing england", pts: 164, move: -2, grad: "linear-gradient(135deg,#fda4af,#f43f5e)" },
];

function TableMock() {
  return (
    <motion.div
      variants={rowsContainer}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      className="glass divide-y divide-white/5 overflow-hidden"
    >
      {TABLE_ROWS.map((r) => (
        <motion.div
          key={r.rank}
          variants={row}
          className={`flex items-center gap-3 px-4 py-3 ${
            r.rank === 1 ? "bg-gold/[0.06]" : ""
          }`}
        >
          <span
            className={`font-display font-bold w-5 text-center ${
              r.rank === 1 ? "text-gold" : "text-muted"
            }`}
          >
            {r.rank}
          </span>
          <span
            className={`text-[10px] font-mono w-7 ${
              r.move > 0 ? "text-pitch" : r.move < 0 ? "text-danger" : "text-muted"
            }`}
          >
            {r.move > 0 ? `▲${r.move}` : r.move < 0 ? `▼${-r.move}` : "—"}
          </span>
          <span
            className="w-7 h-7 rounded-full shrink-0"
            style={{ background: r.grad }}
          />
          <span className="text-sm font-semibold flex-1 min-w-0 truncate">
            {r.name}
            {r.tag && (
              <span className="ml-2 text-[10px] font-mono text-gold uppercase tracking-wider">
                {r.tag}
              </span>
            )}
          </span>
          <span className="font-display font-bold tabular-nums">{r.pts}</span>
        </motion.div>
      ))}
    </motion.div>
  );
}

/* ------------------------------ small helpers ------------------------------- */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-pitch mb-3">
      {children}
    </p>
  );
}

function Chip({ children, accent = "" }: { children: React.ReactNode; accent?: string }) {
  return (
    <span
      className={`inline-block text-xs font-mono px-3 py-1.5 rounded-full border border-white/12 bg-white/[0.03] ${accent}`}
    >
      {children}
    </span>
  );
}

function Bubble({
  children,
  side = "left",
  tone = "glass",
}: {
  children: React.ReactNode;
  side?: "left" | "right";
  tone?: "glass" | "pitch";
}) {
  return (
    <div className={`flex ${side === "right" ? "justify-end" : "justify-start"}`}>
      <span
        className={`max-w-[85%] text-sm px-3.5 py-2 ${
          tone === "pitch"
            ? "bg-pitch text-background rounded-2xl rounded-br-md font-medium"
            : "bg-white/[0.07] rounded-2xl rounded-bl-md"
        }`}
      >
        {children}
      </span>
    </div>
  );
}

/* --------------------------------- page ------------------------------------- */

export default function Landing({ ticker }: { ticker: string[] }) {
  return (
    <div className="relative overflow-x-clip">
      {/* ============================== hero ============================== */}
      <section className="relative min-h-svh flex flex-col">
        <PitchLines />
        <Floodlights />

        {/* ghost year etched into the turf */}
        <div
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display font-bold text-outline leading-none pointer-events-none text-[30vw]"
          aria-hidden
        >
          2026
        </div>

        <header className="relative z-10">
          <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
            <span className="font-display font-bold tracking-tight">
              footy<span className="text-pitch">predz</span>
            </span>
            <Link
              href="/login"
              className="text-xs font-mono uppercase tracking-[0.18em] px-4 py-2 rounded-full border border-white/15 text-muted hover:text-pitch hover:border-pitch/50 transition-colors"
            >
              log in
            </Link>
          </div>
        </header>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 py-12">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-[11px] font-mono uppercase tracking-[0.35em] text-muted"
          >
            world cup 2026 · invite only
          </motion.p>

          <motion.h1
            variants={wordmarkContainer}
            initial="hidden"
            animate="show"
            className="font-display font-bold tracking-tight leading-[0.92] mt-5 text-[clamp(3.4rem,13vw,9.5rem)]"
          >
            <Wordmark word="FOOTY" />
            <Wordmark word="PREDZ" accent />
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.6 }}
            className="text-muted max-w-md mt-7 text-sm sm:text-base leading-relaxed"
          >
            the matchday war room for one group chat. call all 104 fixtures, strap on
            the armband, and let the table decide who actually knows ball.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95, duration: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-3 mt-9"
          >
            <Link
              href="/join"
              className="rounded-full bg-pitch text-background font-display font-bold px-8 py-3.5 hover:bg-pitch-dim transition-all hover:scale-[1.03] active:scale-95 pulse-glow"
            >
              i have the code
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-white/20 px-8 py-3.5 font-display font-semibold text-muted hover:text-foreground hover:border-white/40 transition-all hover:scale-[1.03] active:scale-95"
            >
              back to the table
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3, duration: 0.8 }}
            className="mt-12"
          >
            <span className="stamp">strictly for the footy gc · you know who you are</span>
          </motion.div>
        </div>

        <div className="relative z-10">
          <Ticker items={ticker} />
        </div>
      </section>

      {/* ============================ manifesto ============================ */}
      <section className="relative max-w-4xl mx-auto px-5 py-28 text-center">
        <motion.h2
          {...fadeUp}
          className="font-display font-bold text-3xl sm:text-5xl leading-tight"
        >
          every summer, the gc argues.
          <br />
          <span className="text-grad-gold">this summer, it counts.</span>
        </motion.h2>
        <motion.p {...fadeUp} className="text-muted mt-6 max-w-xl mx-auto text-sm sm:text-base">
          one table. thirty-nine days. every scoreline called before kickoff and every
          miss on the record. your world cup takes finally have consequences.
        </motion.p>
      </section>

      {/* ========================== prediction slip ========================== */}
      <section className="relative max-w-6xl mx-auto px-5 py-20">
        <div className="grid gap-14 lg:grid-cols-2 items-center">
          <div>
            <Eyebrow>01 · predictions</Eyebrow>
            <motion.h2 {...fadeUp} className="font-display font-bold text-3xl sm:text-4xl">
              lock your scores.
            </motion.h2>
            <motion.p {...fadeUp} className="text-muted mt-4 text-sm sm:text-base leading-relaxed">
              exact scorelines pay 10. the right result keeps you breathing. multipliers
              climb every round until the final pays triple — and once a round, the
              banker armband doubles whatever it touches. choose your captain like it
              means something, because it does.
            </motion.p>
            <motion.div {...fadeUp} className="flex flex-wrap gap-2 mt-6">
              <Chip accent="text-pitch">exact +10</Chip>
              <Chip>margin +6</Chip>
              <Chip>result +4</Chip>
              <Chip accent="text-gold">(C) doubles it</Chip>
              <Chip accent="text-gold">final ×3</Chip>
              <Chip accent="text-vio">knockout advance +3</Chip>
            </motion.div>
          </div>
          <PredictionSlip />
        </div>
      </section>

      {/* ======================== table + receipts ======================== */}
      <section className="relative max-w-6xl mx-auto px-5 py-20">
        <div className="grid gap-14 lg:grid-cols-5 items-center">
          <div className="lg:col-span-3">
            <Eyebrow>02 · the table</Eyebrow>
            <motion.h2 {...fadeUp} className="font-display font-bold text-3xl sm:text-4xl">
              the table never lies.
            </motion.h2>
            <motion.p {...fadeUp} className="text-muted mt-4 mb-8 text-sm sm:text-base leading-relaxed">
              live rankings, movement arrows, form graphs, exact-score counts. climb and
              the gc goes quiet. drop two places on a tuesday and they will never let
              you forget it.
            </motion.p>
            <TableMock />
          </div>
          <div className="lg:col-span-2">
            <Receipt />
            <motion.p
              {...fadeUp}
              className="text-center text-muted text-sm mt-8 max-w-xs mx-auto leading-relaxed"
            >
              every point comes with a paper trail.{" "}
              <span className="text-foreground font-semibold">save the receipts</span> —
              they print themselves.
            </motion.p>
          </div>
        </div>
      </section>

      {/* ============================ the chaos ============================ */}
      <section className="relative max-w-6xl mx-auto px-5 py-20">
        <Eyebrow>03 · the chaos</Eyebrow>
        <motion.h2 {...fadeUp} className="font-display font-bold text-3xl sm:text-4xl">
          points hide everywhere.
        </motion.h2>
        <motion.p {...fadeUp} className="text-muted mt-4 max-w-xl text-sm sm:text-base">
          the fixtures are just the day job. the real damage happens in the side
          markets.
        </motion.p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-10">
          <motion.div {...fadeUp} className="glass glass-hover p-6 border-vio/25">
            <div className="font-display font-bold text-5xl text-vio">+100</div>
            <h3 className="font-display font-bold text-lg mt-3">call your dark horse.</h3>
            <p className="text-sm text-muted mt-2 leading-relaxed">
              back one certified outsider before matchday 2. quarters pay 40,
              glory pays the full hundred — and a title to retire on.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="glass glass-hover p-6 border-danger/25">
            <h3 className="font-display font-bold text-lg text-danger">rivalries</h3>
            <div className="mt-4 space-y-2">
              <Bubble>25 says norway cook france. easy money.</Bubble>
              <Bubble side="right" tone="pitch">bet.</Bubble>
            </div>
            <p className="text-sm text-muted mt-4 leading-relaxed">
              1v1 on any match, stake on the line, trash talk on the record. settled by
              the full-time whistle.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="glass glass-hover p-6 border-vio/25">
            <h3 className="font-display font-bold text-lg text-vio">debates</h3>
            <p className="text-sm mt-3 font-semibold">england exit on pens?</p>
            <div className="mt-3 space-y-2 text-xs font-mono">
              <div className="relative rounded-md overflow-hidden border border-white/10 px-3 py-2">
                <div className="absolute inset-y-0 left-0 bg-vio/20" style={{ width: "71%" }} />
                <span className="relative">obviously · 71%</span>
              </div>
              <div className="relative rounded-md overflow-hidden border border-white/10 px-3 py-2">
                <div className="absolute inset-y-0 left-0 bg-white/5" style={{ width: "29%" }} />
                <span className="relative">it&apos;s coming home · 29%</span>
              </div>
            </div>
            <p className="text-sm text-muted mt-4 leading-relaxed">
              pick a side before it locks. reality pays the winners and archives the
              cowards.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="glass glass-hover p-6 border-[#22d3ee]/25">
            <h3 className="font-display font-bold text-lg text-[#22d3ee]">challenges</h3>
            <div className="flex flex-wrap gap-2 mt-4">
              <Chip>hat-trick today? +10</Chip>
              <Chip>both score in the clasico +10</Chip>
              <Chip>red card before sunday +10</Chip>
            </div>
            <p className="text-sm text-muted mt-4 leading-relaxed">
              random side quests dropped mid-tournament. quick points if you actually
              watch the games.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="glass glass-hover p-6 border-gold/25">
            <h3 className="font-display font-bold text-lg text-gold">specials</h3>
            <ul className="text-sm text-muted mt-4 space-y-1.5 font-mono">
              <li className="flex justify-between"><span>champion</span><span className="text-gold">+50</span></li>
              <li className="flex justify-between"><span>golden boot</span><span className="text-gold">+30</span></li>
              <li className="flex justify-between"><span>total goals, closest</span><span className="text-gold">+25</span></li>
              <li className="flex justify-between"><span>group winners</span><span className="text-gold">+5 each</span></li>
            </ul>
            <p className="text-sm text-muted mt-4 leading-relaxed">
              sealed when matchday 2 begins. judged when the trophy is lifted.
            </p>
          </motion.div>

          <motion.div {...fadeUp} className="glass glass-hover p-6">
            <h3 className="font-display font-bold text-lg">badges</h3>
            <div className="flex flex-wrap gap-2 mt-4">
              <Chip accent="text-gold">sniper</Chip>
              <Chip accent="text-gold">on a heater</Chip>
              <Chip accent="text-vio">dark horse whisperer</Chip>
              <Chip accent="text-danger">cooked</Chip>
            </div>
            <p className="text-sm text-muted mt-4 leading-relaxed">
              earned, never bought. each one unlocks a title — and someone in the gc
              wears cooked every single matchday.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ============================ identity ============================ */}
      <section className="relative max-w-6xl mx-auto px-5 py-20">
        <div className="grid gap-12 lg:grid-cols-2 items-center">
          <div>
            <Eyebrow>04 · your shirt</Eyebrow>
            <motion.h2 {...fadeUp} className="font-display font-bold text-3xl sm:text-4xl">
              build your matchday self.
            </motion.h2>
            <motion.p {...fadeUp} className="text-muted mt-4 text-sm sm:text-base leading-relaxed">
              pick your gradient, claim your kit number, swear allegiance to a flag.
              titles can only be earned — walk around as{" "}
              <span className="text-gold">sniper</span> because you hit ten exact
              scores, not because you asked nicely.
            </motion.p>
          </div>
          <motion.div
            variants={rowsContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="space-y-3"
          >
            {[
              { initials: "AK", grad: "linear-gradient(135deg,#00ff87,#0061ff)", kit: 10, title: "on a heater", pts: 239 },
              { initials: "RS", grad: "linear-gradient(135deg,#fb923c,#e879f9)", kit: 7, title: "sniper", pts: 221 },
              { initials: "YOU", grad: "linear-gradient(135deg,#e5e7eb,#6b7280)", kit: 99, title: "rookie (for now)", pts: 0 },
            ].map((p) => (
              <motion.div
                key={p.initials}
                variants={row}
                className="glass glass-hover px-5 py-4 flex items-center gap-4"
              >
                <span
                  className="relative w-12 h-12 rounded-full shrink-0 flex items-center justify-center font-display font-bold text-background text-sm"
                  style={{ background: p.grad }}
                >
                  {p.initials}
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-surface border border-white/20 text-foreground text-[9px] font-mono flex items-center justify-center">
                    {p.kit}
                  </span>
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold italic">{p.title}</div>
                  <div className="text-[11px] text-muted font-mono">kit #{p.kit}</div>
                </div>
                <span className="font-display font-bold tabular-nums text-muted">
                  {p.pts || "—"}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ============================== gate ============================== */}
      <section className="relative px-5 pt-24 pb-20 text-center overflow-hidden">
        <div
          className="absolute inset-x-0 bottom-0 h-[420px] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center bottom, rgba(0,255,135,0.1), transparent 65%)",
          }}
          aria-hidden
        />
        <motion.h2
          {...fadeUp}
          className="relative font-display font-bold text-3xl sm:text-6xl leading-tight max-w-3xl mx-auto"
        >
          the gc has been yapping since 2014.
          <br />
          <span className="text-grad-pitch">time to keep score.</span>
        </motion.h2>
        <motion.div {...fadeUp} className="relative mt-10">
          <Link
            href="/join"
            className="inline-block rounded-full bg-pitch text-background font-display font-bold px-10 py-4 hover:bg-pitch-dim transition-all hover:scale-[1.03] active:scale-95"
          >
            claim your spot
          </Link>
          <p className="text-xs text-muted font-mono mt-6 tracking-wide">
            invite code required. no code, no entry — you know where to find it.
          </p>
        </motion.div>
      </section>

      <footer className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-5 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted font-mono">
          <span>
            footy<span className="text-pitch">predz</span> · summer 2026
          </span>
          <span>made for the footy gc. no randoms.</span>
        </div>
      </footer>
    </div>
  );
}
