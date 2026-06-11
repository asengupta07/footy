export const STAGE_INFO = {
  group: { label: "Group Stage", short: "Groups", multiplier: 1 },
  r32: { label: "Round of 32", short: "R32", multiplier: 1.25 },
  r16: { label: "Round of 16", short: "R16", multiplier: 1.5 },
  qf: { label: "Quarterfinal", short: "QF", multiplier: 2 },
  sf: { label: "Semifinal", short: "SF", multiplier: 2.5 },
  "3pl": { label: "Third Place Playoff", short: "3rd Place", multiplier: 2 },
  final: { label: "The Final", short: "Final", multiplier: 3 },
} as const;

export type Stage = keyof typeof STAGE_INFO;

export const MATCH_POINTS = {
  exact: 10,
  diff: 6,
  result: 4,
  koAdvanceBonus: 3,
} as const;

export const SPECIAL_POINTS = {
  champion: 50,
  runnerUp: 25,
  goldenBoot: 30,
  goldenBall: 25,
  goldenGlove: 20,
  groupWinner: 5,
  totalGoals: 25,
  darkHorse: { qf: 40, sf: 60, final: 80, champion: 100 },
} as const;

export const BADGE_BONUS_POINTS = 5;

export const RIVALRY_STAKES = [5, 10, 15, 20, 25] as const;

// ledger phases — used for sparkline / movement grouping
export const PHASES = [
  "md1",
  "md2",
  "md3",
  "r32",
  "r16",
  "qf",
  "sf",
  "3pl",
  "final",
  "bonus",
] as const;
export type Phase = (typeof PHASES)[number];

export const PHASE_LABELS: Record<Phase, string> = {
  md1: "Matchday 1",
  md2: "Matchday 2",
  md3: "Matchday 3",
  r32: "Round of 32",
  r16: "Round of 16",
  qf: "Quarterfinals",
  sf: "Semifinals",
  "3pl": "Third Place",
  final: "The Final",
  bonus: "Bonus",
};

export interface BadgeDef {
  key: string;
  name: string;
  description: string;
  shame?: boolean;
}

export const BADGES: BadgeDef[] = [
  { key: "locked_in", name: "locked in", description: "3 exact scores in a row. genuinely scary behaviour." },
  { key: "sniper", name: "sniper", description: "10 exact scorelines called. touch grass." },
  { key: "heater", name: "on a heater", description: "5 correct results back to back." },
  { key: "called_it", name: "called it", description: "picked the world champion before matchday 2." },
  { key: "dark_horse_whisperer", name: "dark horse whisperer", description: "your dark horse actually showed up. respect." },
  { key: "armband_merchant", name: "armband merchant", description: "3 banker picks landed in a row. captain fantastic." },
  { key: "ratio_king", name: "ratio king", description: "won 5 debates. the gc has no choice but to listen." },
  { key: "one_v_one", name: "1v1 me", description: "won 5 rivalries. stop bullying the gc." },
  { key: "first_in_gc", name: "first in the gc", description: "locked all of matchday 1 a full day early. down astronomically bad for this app." },
  { key: "cooked", name: "cooked", description: "lowest points of the latest matchday. it happens to the best of us. it happened to you.", shame: true },
];

export const BADGE_MAP: Record<string, BadgeDef> = Object.fromEntries(
  BADGES.map((b) => [b.key, b])
);

// avatar / banner gradient presets
export const GRADIENTS: { id: string; from: string; to: string; name: string }[] = [
  { id: "pitch", from: "#00ff87", to: "#0061ff", name: "pitch lights" },
  { id: "gold", from: "#ffc94d", to: "#ff5d73", name: "trophy hour" },
  { id: "vio", from: "#a78bfa", to: "#00ff87", name: "night game" },
  { id: "fire", from: "#ff5d73", to: "#ffc94d", name: "on a heater" },
  { id: "ice", from: "#7dd3fc", to: "#a78bfa", name: "cold finish" },
  { id: "lime", from: "#bef264", to: "#00c96b", name: "fresh turf" },
  { id: "sunset", from: "#fb923c", to: "#e879f9", name: "stoppage time" },
  { id: "ocean", from: "#22d3ee", to: "#0061ff", name: "deep press" },
  { id: "rose", from: "#fda4af", to: "#f43f5e", name: "worldie" },
  { id: "mono", from: "#e5e7eb", to: "#6b7280", name: "clean sheet" },
  { id: "royal", from: "#818cf8", to: "#312e81", name: "big game player" },
  { id: "venom", from: "#a3e635", to: "#0d9488", name: "venomous" },
];

export const DEFAULT_TITLE = "rookie";

// Specials stay editable until the first Matchday 2 kickoff.
export const SPECIALS_LOCK_ISO = "2026-06-18T21:30:00+05:30";

// One-off commissioner override: Match 1 stays open through the scheduled
// 45-minute mark. Every match not listed here locks at kickoff.
export const MATCH_LOCK_OVERRIDES: Readonly<Partial<Record<number, string>>> = {
  1: "2026-06-12T01:15:00+05:30",
};

export function gradientById(id: string) {
  return GRADIENTS.find((g) => g.id === id) ?? GRADIENTS[0];
}
