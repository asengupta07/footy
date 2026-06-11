import mongoose, { Schema, type Model } from "mongoose";

// admin-thrown side quests: "hat-trick today?", "over/under 2.5 in the clasico" etc.
export interface IChallenge {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  options: string[];
  points: number;
  locksAt: Date;
  status: "open" | "settled";
  correctOption?: number; // index into options
  createdAt: Date;
  updatedAt: Date;
}

const ChallengeSchema = new Schema<IChallenge>(
  {
    title: { type: String, required: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 300 },
    options: {
      type: [String],
      required: true,
      validate: (v: string[]) => v.length >= 2 && v.length <= 6,
    },
    points: { type: Number, default: 10, min: 1, max: 100 },
    locksAt: { type: Date, required: true },
    status: { type: String, enum: ["open", "settled"], default: "open" },
    correctOption: { type: Number },
  },
  { timestamps: true }
);

const Challenge: Model<IChallenge> =
  (mongoose.models.Challenge as Model<IChallenge>) ||
  mongoose.model<IChallenge>("Challenge", ChallengeSchema);

export default Challenge;
