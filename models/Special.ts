import mongoose, { Schema, type Model } from "mongoose";

// one document per user — tournament-long picks locked at the first Matchday 2 kickoff
export interface ISpecial {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  champion: string; // team code
  runnerUp: string; // team code — scores if it reaches the final
  goldenBoot: string; // free-text player name
  goldenBall: string;
  goldenGlove: string;
  darkHorse: string; // team code from the eligible list
  totalGoals: number; // total goals across all 104 games, closest wins
  groupWinners: Record<string, string>; // { A: "MEX", ... }
  createdAt: Date;
  updatedAt: Date;
}

const SpecialSchema = new Schema<ISpecial>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    champion: { type: String, default: "" },
    runnerUp: { type: String, default: "" },
    goldenBoot: { type: String, default: "", maxlength: 60 },
    goldenBall: { type: String, default: "", maxlength: 60 },
    goldenGlove: { type: String, default: "", maxlength: 60 },
    darkHorse: { type: String, default: "" },
    totalGoals: { type: Number, default: 0, min: 0, max: 600 },
    groupWinners: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false }
);

const Special: Model<ISpecial> =
  (mongoose.models.Special as Model<ISpecial>) ||
  mongoose.model<ISpecial>("Special", SpecialSchema);

export default Special;
