import mongoose, { Schema, type Model } from "mongoose";

// the gc's spiciest takes, settled by reality:
// "england exit on pens?", "mbappe outscores haaland?"
export interface IDebate {
  _id: mongoose.Types.ObjectId;
  question: string;
  context: string;
  options: string[];
  points: number;
  locksAt: Date;
  status: "open" | "settled";
  settledOption?: number;
  createdAt: Date;
  updatedAt: Date;
}

const DebateSchema = new Schema<IDebate>(
  {
    question: { type: String, required: true, maxlength: 140 },
    context: { type: String, default: "", maxlength: 300 },
    options: {
      type: [String],
      required: true,
      validate: (v: string[]) => v.length >= 2 && v.length <= 4,
    },
    points: { type: Number, default: 15, min: 1, max: 100 },
    locksAt: { type: Date, required: true },
    status: { type: String, enum: ["open", "settled"], default: "open" },
    settledOption: { type: Number },
  },
  { timestamps: true }
);

const Debate: Model<IDebate> =
  (mongoose.models.Debate as Model<IDebate>) ||
  mongoose.model<IDebate>("Debate", DebateSchema);

export default Debate;
