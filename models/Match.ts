import mongoose, { Schema, type Model } from "mongoose";
import type { Stage } from "@/lib/constants";

export interface MatchResult {
  homeGoals: number;
  awayGoals: number;
  // knockout only: team code of the side that advances (covers pens after a draw)
  koWinner?: string;
}

export interface IMatch {
  _id: mongoose.Types.ObjectId;
  matchNo: number; // 1..104
  stage: Stage;
  group?: string; // group stage only, "A".."L"
  matchday?: number; // group stage only, 1..3
  kickoff: Date; // UTC
  // homeSlot/awaySlot hold the immutable bracket source ("W73", "A1", "3-ABCDF",
  // or a team code for group games). home/away hold the resolved team code once known.
  homeSlot: string;
  awaySlot: string;
  home: string;
  away: string;
  status: "scheduled" | "finished";
  result?: MatchResult;
}

const MatchSchema = new Schema<IMatch>({
  matchNo: { type: Number, required: true, unique: true },
  stage: {
    type: String,
    required: true,
    enum: ["group", "r32", "r16", "qf", "sf", "3pl", "final"],
  },
  group: { type: String },
  matchday: { type: Number },
  kickoff: { type: Date, required: true },
  homeSlot: { type: String, required: true },
  awaySlot: { type: String, required: true },
  home: { type: String, required: true },
  away: { type: String, required: true },
  status: { type: String, enum: ["scheduled", "finished"], default: "scheduled" },
  result: {
    type: {
      homeGoals: { type: Number, required: true, min: 0 },
      awayGoals: { type: Number, required: true, min: 0 },
      koWinner: { type: String },
    },
    default: undefined,
    _id: false,
  },
});

const Match: Model<IMatch> =
  (mongoose.models.Match as Model<IMatch>) || mongoose.model<IMatch>("Match", MatchSchema);

export default Match;
