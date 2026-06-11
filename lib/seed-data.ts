// canonical tournament data for Footy Predz.
// All kickoff times are IST encoded with the +05:30 offset. The source schedule
// groups fixtures by host-local date, so early-morning IST times roll to the next day.

export interface TeamSeed {
  code: string;
  name: string;
  flag: string;
  group: string;
  darkHorseEligible: boolean;
}

// the obvious favourites are not dark-horse material
const FAVOURITES = new Set([
  "ARG", "FRA", "ENG", "ESP", "BRA", "GER", "POR",
  "NED", "BEL", "CRO", "URU", "COL", "MEX", "USA",
]);

const T = (code: string, name: string, flag: string, group: string): TeamSeed => ({
  code,
  name,
  flag,
  group,
  darkHorseEligible: !FAVOURITES.has(code),
});

export const TEAMS: TeamSeed[] = [
  // group A
  T("MEX", "Mexico", "🇲🇽", "A"),
  T("RSA", "South Africa", "🇿🇦", "A"),
  T("KOR", "South Korea", "🇰🇷", "A"),
  T("CZE", "Czechia", "🇨🇿", "A"),
  // group B
  T("CAN", "Canada", "🇨🇦", "B"),
  T("BIH", "Bosnia", "🇧🇦", "B"),
  T("QAT", "Qatar", "🇶🇦", "B"),
  T("SUI", "Switzerland", "🇨🇭", "B"),
  // group C
  T("BRA", "Brazil", "🇧🇷", "C"),
  T("MAR", "Morocco", "🇲🇦", "C"),
  T("HAI", "Haiti", "🇭🇹", "C"),
  T("SCO", "Scotland", "🏴󠁧󠁢󠁳󠁣󠁴󠁿", "C"),
  // group D
  T("USA", "USA", "🇺🇸", "D"),
  T("PAR", "Paraguay", "🇵🇾", "D"),
  T("AUS", "Australia", "🇦🇺", "D"),
  T("TUR", "Türkiye", "🇹🇷", "D"),
  // group E
  T("GER", "Germany", "🇩🇪", "E"),
  T("CUW", "Curaçao", "🇨🇼", "E"),
  T("CIV", "Ivory Coast", "🇨🇮", "E"),
  T("ECU", "Ecuador", "🇪🇨", "E"),
  // group F
  T("NED", "Netherlands", "🇳🇱", "F"),
  T("JPN", "Japan", "🇯🇵", "F"),
  T("SWE", "Sweden", "🇸🇪", "F"),
  T("TUN", "Tunisia", "🇹🇳", "F"),
  // group G
  T("BEL", "Belgium", "🇧🇪", "G"),
  T("EGY", "Egypt", "🇪🇬", "G"),
  T("IRN", "Iran", "🇮🇷", "G"),
  T("NZL", "New Zealand", "🇳🇿", "G"),
  // group H
  T("ESP", "Spain", "🇪🇸", "H"),
  T("CPV", "Cape Verde", "🇨🇻", "H"),
  T("KSA", "Saudi Arabia", "🇸🇦", "H"),
  T("URU", "Uruguay", "🇺🇾", "H"),
  // group I
  T("FRA", "France", "🇫🇷", "I"),
  T("SEN", "Senegal", "🇸🇳", "I"),
  T("IRQ", "Iraq", "🇮🇶", "I"),
  T("NOR", "Norway", "🇳🇴", "I"),
  // group J
  T("ARG", "Argentina", "🇦🇷", "J"),
  T("ALG", "Algeria", "🇩🇿", "J"),
  T("AUT", "Austria", "🇦🇹", "J"),
  T("JOR", "Jordan", "🇯🇴", "J"),
  // group K
  T("POR", "Portugal", "🇵🇹", "K"),
  T("COD", "DR Congo", "🇨🇩", "K"),
  T("UZB", "Uzbekistan", "🇺🇿", "K"),
  T("COL", "Colombia", "🇨🇴", "K"),
  // group L
  T("ENG", "England", "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "L"),
  T("CRO", "Croatia", "🇭🇷", "L"),
  T("GHA", "Ghana", "🇬🇭", "L"),
  T("PAN", "Panama", "🇵🇦", "L"),
];

export interface MatchSeed {
  matchNo: number;
  stage: "group" | "r32" | "r16" | "qf" | "sf" | "3pl" | "final";
  group?: string;
  matchday?: number;
  kickoff: string; // ISO with +05:30 offset
  home: string; // team code or slot
  away: string;
}

const G = (
  matchNo: number,
  group: string,
  matchday: number,
  kickoff: string,
  home: string,
  away: string
): MatchSeed => ({ matchNo, stage: "group", group, matchday, kickoff, home, away });

const K = (
  matchNo: number,
  stage: MatchSeed["stage"],
  kickoff: string,
  home: string,
  away: string
): MatchSeed => ({ matchNo, stage, kickoff, home, away });

export const MATCHES: MatchSeed[] = [
  // ----- matchday 1 -----
  G(1, "A", 1, "2026-06-12T00:30:00+05:30", "MEX", "RSA"),
  G(2, "A", 1, "2026-06-12T07:30:00+05:30", "KOR", "CZE"),
  G(3, "B", 1, "2026-06-13T00:30:00+05:30", "CAN", "BIH"),
  G(4, "D", 1, "2026-06-13T06:30:00+05:30", "USA", "PAR"),
  G(5, "B", 1, "2026-06-14T00:30:00+05:30", "QAT", "SUI"),
  G(6, "C", 1, "2026-06-14T03:30:00+05:30", "BRA", "MAR"),
  G(7, "C", 1, "2026-06-14T06:30:00+05:30", "HAI", "SCO"),
  G(8, "F", 1, "2026-06-15T01:30:00+05:30", "NED", "JPN"),
  G(9, "E", 1, "2026-06-15T04:30:00+05:30", "CIV", "ECU"),
  G(10, "F", 1, "2026-06-15T07:30:00+05:30", "SWE", "TUN"),
  G(11, "D", 1, "2026-06-15T09:30:00+05:30", "AUS", "TUR"),
  G(12, "E", 1, "2026-06-14T22:30:00+05:30", "GER", "CUW"),
  G(13, "G", 1, "2026-06-16T00:30:00+05:30", "BEL", "EGY"),
  G(14, "H", 1, "2026-06-16T03:30:00+05:30", "KSA", "URU"),
  G(15, "G", 1, "2026-06-16T06:30:00+05:30", "IRN", "NZL"),
  G(16, "H", 1, "2026-06-15T21:30:00+05:30", "ESP", "CPV"),
  G(17, "I", 1, "2026-06-17T00:30:00+05:30", "FRA", "SEN"),
  G(18, "I", 1, "2026-06-17T03:30:00+05:30", "IRQ", "NOR"),
  G(19, "J", 1, "2026-06-17T06:30:00+05:30", "ARG", "ALG"),
  G(20, "L", 1, "2026-06-18T01:30:00+05:30", "ENG", "CRO"),
  G(21, "L", 1, "2026-06-18T04:30:00+05:30", "GHA", "PAN"),
  G(22, "K", 1, "2026-06-18T07:30:00+05:30", "UZB", "COL"),
  G(23, "J", 1, "2026-06-18T09:30:00+05:30", "AUT", "JOR"),
  G(24, "K", 1, "2026-06-17T22:30:00+05:30", "POR", "COD"),
  // ----- matchday 2 -----
  G(25, "B", 2, "2026-06-19T00:30:00+05:30", "SUI", "BIH"),
  G(26, "B", 2, "2026-06-19T03:30:00+05:30", "CAN", "QAT"),
  G(27, "A", 2, "2026-06-19T06:30:00+05:30", "MEX", "KOR"),
  G(28, "A", 2, "2026-06-18T21:30:00+05:30", "CZE", "RSA"),
  G(29, "D", 2, "2026-06-20T00:30:00+05:30", "USA", "AUS"),
  G(30, "C", 2, "2026-06-20T03:30:00+05:30", "SCO", "MAR"),
  G(31, "C", 2, "2026-06-20T06:00:00+05:30", "BRA", "HAI"),
  G(32, "D", 2, "2026-06-20T08:30:00+05:30", "TUR", "PAR"),
  G(33, "E", 2, "2026-06-21T01:30:00+05:30", "GER", "CIV"),
  G(34, "E", 2, "2026-06-21T05:30:00+05:30", "ECU", "CUW"),
  G(35, "F", 2, "2026-06-20T22:30:00+05:30", "NED", "SWE"),
  G(36, "G", 2, "2026-06-22T00:30:00+05:30", "BEL", "IRN"),
  G(37, "H", 2, "2026-06-22T03:30:00+05:30", "URU", "CPV"),
  G(38, "G", 2, "2026-06-22T06:30:00+05:30", "NZL", "EGY"),
  G(39, "F", 2, "2026-06-22T09:30:00+05:30", "TUN", "JPN"),
  G(40, "H", 2, "2026-06-21T21:30:00+05:30", "ESP", "KSA"),
  G(41, "I", 2, "2026-06-23T02:30:00+05:30", "FRA", "IRQ"),
  G(42, "I", 2, "2026-06-23T05:30:00+05:30", "NOR", "SEN"),
  G(43, "J", 2, "2026-06-23T08:30:00+05:30", "JOR", "ALG"),
  G(44, "J", 2, "2026-06-22T22:30:00+05:30", "ARG", "AUT"),
  G(45, "L", 2, "2026-06-24T01:30:00+05:30", "ENG", "GHA"),
  G(46, "L", 2, "2026-06-24T04:30:00+05:30", "PAN", "CRO"),
  G(47, "K", 2, "2026-06-24T07:30:00+05:30", "COL", "COD"),
  G(48, "K", 2, "2026-06-23T22:30:00+05:30", "POR", "UZB"),
  // ----- matchday 3 (simultaneous group finales) -----
  G(49, "B", 3, "2026-06-25T00:30:00+05:30", "BIH", "QAT"),
  G(50, "B", 3, "2026-06-25T00:30:00+05:30", "SUI", "CAN"),
  G(51, "C", 3, "2026-06-25T03:30:00+05:30", "MAR", "HAI"),
  G(52, "C", 3, "2026-06-25T03:30:00+05:30", "SCO", "BRA"),
  G(53, "A", 3, "2026-06-25T06:30:00+05:30", "RSA", "KOR"),
  G(54, "A", 3, "2026-06-25T06:30:00+05:30", "CZE", "MEX"),
  G(55, "E", 3, "2026-06-26T01:30:00+05:30", "CUW", "CIV"),
  G(56, "E", 3, "2026-06-26T01:30:00+05:30", "ECU", "GER"),
  G(57, "F", 3, "2026-06-26T04:30:00+05:30", "TUN", "NED"),
  G(58, "F", 3, "2026-06-26T04:30:00+05:30", "JPN", "SWE"),
  G(59, "D", 3, "2026-06-26T07:30:00+05:30", "PAR", "AUS"),
  G(60, "D", 3, "2026-06-26T07:30:00+05:30", "TUR", "USA"),
  G(61, "I", 3, "2026-06-27T00:30:00+05:30", "SEN", "IRQ"),
  G(62, "I", 3, "2026-06-27T00:30:00+05:30", "NOR", "FRA"),
  G(63, "H", 3, "2026-06-27T05:30:00+05:30", "URU", "ESP"),
  G(64, "H", 3, "2026-06-27T05:30:00+05:30", "CPV", "KSA"),
  G(65, "G", 3, "2026-06-27T08:30:00+05:30", "NZL", "BEL"),
  G(66, "G", 3, "2026-06-27T08:30:00+05:30", "EGY", "IRN"),
  G(67, "L", 3, "2026-06-28T02:30:00+05:30", "PAN", "ENG"),
  G(68, "L", 3, "2026-06-28T02:30:00+05:30", "CRO", "GHA"),
  G(69, "K", 3, "2026-06-28T05:00:00+05:30", "COD", "UZB"),
  G(70, "K", 3, "2026-06-28T05:00:00+05:30", "COL", "POR"),
  G(71, "J", 3, "2026-06-28T07:30:00+05:30", "ALG", "AUT"),
  G(72, "J", 3, "2026-06-28T07:30:00+05:30", "JOR", "ARG"),
  // ----- round of 32 -----
  K(73, "r32", "2026-06-29T00:30:00+05:30", "A2", "B2"),
  K(74, "r32", "2026-06-30T02:00:00+05:30", "E1", "3-ABCDF"),
  K(75, "r32", "2026-06-30T06:30:00+05:30", "F1", "C2"),
  K(76, "r32", "2026-06-29T22:30:00+05:30", "C1", "F2"),
  K(77, "r32", "2026-07-01T02:30:00+05:30", "I1", "3-CDFGH"),
  K(78, "r32", "2026-06-30T22:30:00+05:30", "E2", "I2"),
  K(79, "r32", "2026-07-01T06:30:00+05:30", "A1", "3-CEFHI"),
  K(80, "r32", "2026-07-01T21:30:00+05:30", "L1", "3-EHIJK"),
  K(81, "r32", "2026-07-02T05:30:00+05:30", "D1", "3-BEFIJ"),
  K(82, "r32", "2026-07-02T01:30:00+05:30", "G1", "3-AEHIJ"),
  K(83, "r32", "2026-07-03T04:30:00+05:30", "K2", "L2"),
  K(84, "r32", "2026-07-03T00:30:00+05:30", "H1", "J2"),
  K(85, "r32", "2026-07-03T08:30:00+05:30", "B1", "3-EFGIJ"),
  K(86, "r32", "2026-07-04T03:30:00+05:30", "J1", "H2"),
  K(87, "r32", "2026-07-04T07:00:00+05:30", "K1", "3-DEIJL"),
  K(88, "r32", "2026-07-03T23:30:00+05:30", "D2", "G2"),
  // ----- round of 16 -----
  K(89, "r16", "2026-07-05T02:30:00+05:30", "W74", "W77"),
  K(90, "r16", "2026-07-04T22:30:00+05:30", "W73", "W75"),
  K(91, "r16", "2026-07-06T01:30:00+05:30", "W76", "W78"),
  K(92, "r16", "2026-07-06T05:30:00+05:30", "W79", "W80"),
  K(93, "r16", "2026-07-07T00:30:00+05:30", "W83", "W84"),
  K(94, "r16", "2026-07-07T05:30:00+05:30", "W81", "W82"),
  K(95, "r16", "2026-07-07T21:30:00+05:30", "W86", "W88"),
  K(96, "r16", "2026-07-08T01:30:00+05:30", "W85", "W87"),
  // ----- quarterfinals -----
  K(97, "qf", "2026-07-10T01:30:00+05:30", "W89", "W90"),
  K(98, "qf", "2026-07-11T00:30:00+05:30", "W93", "W94"),
  K(99, "qf", "2026-07-12T02:30:00+05:30", "W91", "W92"),
  K(100, "qf", "2026-07-12T06:30:00+05:30", "W95", "W96"),
  // ----- semifinals -----
  K(101, "sf", "2026-07-15T00:30:00+05:30", "W97", "W98"),
  K(102, "sf", "2026-07-16T00:30:00+05:30", "W99", "W100"),
  // ----- third place -----
  K(103, "3pl", "2026-07-19T02:30:00+05:30", "L101", "L102"),
  // ----- the final -----
  K(104, "final", "2026-07-20T00:30:00+05:30", "W101", "W102"),
];
