# Footy Predz

The World Cup 2026 prediction arena. Built exclusively for the Footy gc — invite code or nothing.

104 matches, one table, zero mercy. Predict every scoreline, captain your banker, back a dark horse, start rivalries, win debates, and collect badges while the leaderboard decides who actually knows ball.

## Stack

- Next.js 16 (App Router, no `src/`), TypeScript, Tailwind CSS v4
- MongoDB + Mongoose
- React Three Fiber + drei (3D landing page)
- framer-motion, canvas-confetti
- Hand-rolled auth: bcryptjs + jose JWT in an httpOnly cookie

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure `.env.local` (already included; see `.env.example` for the shape):

   | Variable | Purpose |
   | --- | --- |
   | `MONGODB_URI` | MongoDB connection string |
   | `JWT_SECRET` | Session signing secret (any long random string) |
   | `INVITE_CODE` | The code you share in the gc. Case-insensitive at signup |
   | `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Seeded commissioner account |

3. Seed the database (teams, all 104 fixtures, admin account). Safe to re-run — it never overwrites live results or bracket state:

   ```bash
   npm run seed
   ```

4. Run it:

   ```bash
   npm run dev
   ```

Log in as the admin account, or sign up with the invite code.

## How scoring works

Full in-app version at `/rules`.

- **Match predictions** — exact score 10, correct result + goal margin 6, correct result 4. Knockouts add +3 for calling who advances (draw predictions require an advance pick). Everything is multiplied by stage: groups 1x, R32 1.25x, R16 1.5x, QF 2x, SF 2.5x, third place 2x, final 3x.
- **Banker** — one per group matchday and one per knockout round; doubles that match's points. Committed once its match betting deadline passes.
- **Specials** (sealed at the first Matchday 2 kickoff) — champion 50, beaten-finalist pick reaching the final 25, golden boot 30 / ball 25 / glove 20, each correct group winner 5, closest total-goals call 25 (ties split).
- **Dark horse** — one pick from the curated outsider list: quarters 40, semis 60, final 80, champions 100.
- **Challenges** (default 10) and **debates** (default 15) — created and settled by the commissioner.
- **Rivalries** — 1v1 on a single match for a 5–25 point stake. Higher prediction score (banker excluded) takes the stake off the loser; ties refund.
- **Badges** — earned automatically; each non-shame badge pays a one-time +5 and unlocks a profile title.

All points live in a single ledger collection, so every settle is idempotent — re-submitting a corrected result rebuilds the affected entries.

## Commissioner guide (`/admin`)

- **Results needed** — enter the score once a match finishes (90-minute score for knockouts; on a draw, pick the side that advanced). Points, rivalry settlements, bracket propagation, and badges all fire on settle. Recently settled matches can be amended.
- **Bracket slots** — group winners/runners-up and knockout winners propagate automatically. The eight third-place qualifiers are assigned manually (a ranked thirds table appears once groups finish). Any slot can be overridden.
- **Challenges / debates** — create with options, points, and a lock time; settle with the verdict once reality lands.
- **Tournament awards** — after all 104 matches are settled, enter the golden boot/ball/glove winners and settle the specials in one shot. Name matching is fuzzy (case and accents ignored, partial matches allowed) — eyeball the players' spellings in the table provided.

## Schedule notes

- All kickoff times are IST and displayed in IST for everyone.
- Fixtures are hard-coded in `lib/seed-data.ts` from the schedule shared in the gc and stored at their actual IST date and time; matchday-3 group games kick off simultaneously, as they should.
- Match numbers 1–72 are the group games in chronological order; 73–104 follow the official knockout numbering (G73–G104).

## Project map

```
app/                  pages (App Router) + API route handlers
  (app)/              authed area: dashboard, predictions, bracket, specials,
                      challenges, debates, rivalries, leaderboard, matches,
                      profile, rules, admin
  api/                auth, predictions, specials, polls, rivalries, admin
components/           UI building blocks (cards, forms, podium, 3D landing)
lib/                  db connection, scoring engine, settle pipeline, badges,
                      leaderboard aggregation, seed data, constants
models/               Mongoose schemas
scripts/seed.ts       database seeder (npm run seed)
```

## House rules

The commissioner's verdicts are final. Strictly for the Footy gc — no randoms.
