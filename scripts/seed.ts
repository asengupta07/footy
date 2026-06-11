import { config } from "dotenv";
config({ path: ".env.local" });

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Team from "../models/Team";
import Match from "../models/Match";
import User from "../models/User";
import { TEAMS, MATCHES } from "../lib/seed-data";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing in .env.local");
  await mongoose.connect(uri);
  console.log("connected to mongo");

  // teams: upsert by code (safe to re-run)
  for (const t of TEAMS) {
    await Team.updateOne({ code: t.code }, { $set: t }, { upsert: true });
  }
  console.log(`teams seeded: ${TEAMS.length}`);

  // matches: upsert by matchNo. only $setOnInsert for resolvable fields so a re-run
  // never clobbers live results or already-propagated knockout slots.
  for (const m of MATCHES) {
    await Match.updateOne(
      { matchNo: m.matchNo },
      {
        $set: {
          stage: m.stage,
          group: m.group,
          matchday: m.matchday,
          kickoff: new Date(m.kickoff),
          homeSlot: m.home,
          awaySlot: m.away,
        },
        $setOnInsert: {
          home: m.home,
          away: m.away,
          status: "scheduled",
        },
      },
      { upsert: true }
    );
  }
  console.log(`matches seeded: ${MATCHES.length}`);

  // admin account
  const adminUsername = (process.env.ADMIN_USERNAME || "admin").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "changeme-footy-admin";
  const existing = await User.findOne({ username: adminUsername });
  if (!existing) {
    await User.create({
      username: adminUsername,
      displayName: "The Commissioner",
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "admin",
      profile: { avatarGradient: "gold", bannerGradient: "royal", title: "commissioner" },
    });
    console.log(`admin user created: ${adminUsername}`);
  } else {
    console.log(`admin user already exists: ${adminUsername}`);
  }

  const teamCount = await Team.countDocuments();
  const matchCount = await Match.countDocuments();
  console.log(`db state: ${teamCount} teams, ${matchCount} matches`);

  await mongoose.disconnect();
  console.log("done");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
