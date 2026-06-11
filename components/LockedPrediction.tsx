import type { MatchView, PredictionView, TeamLite } from "@/lib/views";

const TEAM_LINES: Record<string, string> = {
  MEX: "El Tri have been given the keys. Mexico City is already honking.",
  RSA: "Bafana Bafana plot twist loading. The group chat is not prepared.",
  KOR: "The Taegeuk Warriors are pressing like the Wi-Fi bill depends on it.",
  CZE: "Czechia have brought structure, counters, and absolutely no small talk.",
  CAN: "Maple-fuelled confidence. Canada have apparently chosen violence.",
  BIH: "The Dragons are awake. Somebody check the nearest roof.",
  QAT: "Al Annabi have the script and they are refusing to share it.",
  SUI: "Swiss timing, Swiss order, deeply inconvenient for the opposition.",
  BRA: "Brazil have entered samba mode. Defenders may file complaints later.",
  MAR: "The Atlas Lions are hunting. Another giant-killing group chat may be forming.",
  HAI: "The Grenadiers have arrived with upset energy and zero apologies.",
  SCO: "The Tartan Army believe. This has never caused emotional damage before.",
  USA: "Stars, stripes, and a suspicious amount of confidence.",
  PAR: "La Albirroja are making this ugly in the most beautiful way.",
  AUS: "The Socceroos are bouncing forward. Subtlety has left the building.",
  TUR: "Türkiye are serving pure tournament chaos, extra hot.",
  GER: "The machine is humming. Someone has opened the tournament spreadsheet.",
  CUW: "Curaçao have brought island rhythm and a very serious upset application.",
  CIV: "The Elephants are charging. Parking the bus is no longer an option.",
  ECU: "La Tri are climbing fast. Altitude not included, pressure very much included.",
  NED: "Oranje geometry is happening. The passing triangles have unionised.",
  JPN: "The Samurai Blue are moving the ball before the camera can catch up.",
  SWE: "Sweden have assembled the flat-pack counterattack. No spare parts.",
  TUN: "The Carthage Eagles are circling. This prediction has sharp edges.",
  BEL: "Belgium's golden generation has requested one more meeting.",
  EGY: "The Pharaohs have commissioned another chapter. Very modest behaviour.",
  IRN: "Team Melli are locking the doors and keeping the receipt.",
  NZL: "The All Whites have chosen the improbable route. Respectfully, why not?",
  ESP: "Spain have 73 percent possession in your imagination already.",
  CPV: "The Blue Sharks smell an upset. The water is no longer safe.",
  KSA: "The Green Falcons are soaring. Another famous ambush is on the mood board.",
  URU: "La Celeste have turned this into a street fight with excellent technique.",
  FRA: "Les Bleus have activated the ridiculous squad-depth cheat code.",
  SEN: "The Lions of Teranga are running at this prediction with serious intent.",
  IRQ: "The Lions of Mesopotamia are writing a very loud underdog story.",
  NOR: "Norway have brought the fjord-powered goal machine. Please stand back.",
  ARG: "La Albiceleste have the main-character lighting again.",
  ALG: "The Desert Foxes are plotting. The defence has misplaced the map.",
  AUT: "Austria are pressing with the efficiency of a very angry orchestra.",
  JOR: "The Chivalrous Ones have entered with upset plans and excellent posture.",
  POR: "Portugal have selected drama, technique, and one extremely important free kick.",
  COD: "The Leopards are loose. This bracket may require supervision.",
  UZB: "The White Wolves are hunting their first big tournament headline.",
  COL: "Los Cafeteros are brewing something strong. Sleep is cancelled.",
  ENG: "England expect. What could possibly go emotionally wrong?",
  CRO: "Croatia have taken the scenic route to another deep tournament run.",
  GHA: "The Black Stars are shining. The midfield has become a dance floor.",
  PAN: "Los Canaleros are opening a route straight through the defence.",
};

const DRAW_LINES = [
  "A diplomatic incident disguised as a football match.",
  "Shared points, shared trauma, no clean group-chat verdict.",
  "Both fanbases leave convinced they were robbed. Football heritage.",
  "The midfield wins. Everyone else files an appeal.",
];

function fallbackTeam(team: TeamLite | null, slot: string): string {
  return team?.name ?? slot;
}

function resultLine(match: MatchView, prediction: PredictionView): string {
  const homeName = fallbackTeam(match.homeTeam, match.home);
  const awayName = fallbackTeam(match.awayTeam, match.away);

  if (prediction.homeGoals === prediction.awayGoals) {
    const index =
      (match.matchNo + prediction.homeGoals + prediction.awayGoals) % DRAW_LINES.length;
    const advance =
      prediction.koPick === "home"
        ? `${homeName} still sneak through.`
        : prediction.koPick === "away"
          ? `${awayName} still sneak through.`
          : "";
    return `${homeName} and ${awayName}: ${DRAW_LINES[index]} ${advance}`.trim();
  }

  const winner =
    prediction.homeGoals > prediction.awayGoals ? match.homeTeam : match.awayTeam;
  const winnerName =
    prediction.homeGoals > prediction.awayGoals ? homeName : awayName;
  return TEAM_LINES[winner?.code ?? ""] ?? `${winnerName} have been handed the main-character role.`;
}

export default function LockedPrediction({
  match,
  prediction,
}: {
  match: MatchView;
  prediction: PredictionView | null;
}) {
  if (!prediction) {
    return (
      <div className="mt-4 rounded-xl border border-dashed border-white/10 bg-white/[0.025] p-3">
        <div className="prediction-empty-bar h-2 overflow-hidden rounded-full" />
        <p className="mt-2 text-center text-xs italic text-muted">
          blank slip. fearless abstention or elite-level forgetting? history will decide.
        </p>
      </div>
    );
  }

  const total = prediction.homeGoals + prediction.awayGoals;
  const homeShare =
    total === 0 ? 50 : Math.max(14, Math.min(86, (prediction.homeGoals / total) * 100));
  const awayShare = 100 - homeShare;
  const homeCode = match.homeTeam?.code ?? match.home;
  const awayCode = match.awayTeam?.code ?? match.away;

  return (
    <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.025] p-3">
      <div className="mb-2 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-muted">
        <span>your match script</span>
        <span className={prediction.isBanker ? "text-gold" : "text-pitch"}>
          {prediction.isBanker ? "captain's cut" : "sealed take"}
        </span>
      </div>

      <div
        className="flex h-8 overflow-hidden rounded-lg border border-white/10 bg-white/5"
        aria-label={`${homeCode} ${prediction.homeGoals}, ${awayCode} ${prediction.awayGoals}`}
      >
        <div
          className="prediction-bar-home flex items-center gap-1.5 px-2 font-display text-xs font-bold text-background"
          style={{ width: `${homeShare}%` }}
        >
          <span className="truncate">{homeCode}</span>
          <span className="text-base tabular-nums">{prediction.homeGoals}</span>
        </div>
        <div
          className="prediction-bar-away flex items-center justify-end gap-1.5 px-2 font-display text-xs font-bold text-background"
          style={{ width: `${awayShare}%` }}
        >
          <span className="text-base tabular-nums">{prediction.awayGoals}</span>
          <span className="truncate">{awayCode}</span>
        </div>
      </div>

      <p className="mt-2 text-center text-xs leading-5 text-muted">
        {resultLine(match, prediction)}
      </p>
    </div>
  );
}
