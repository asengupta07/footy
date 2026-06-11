import mongoose, { Schema, type Model } from "mongoose";

export interface IPrediction {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  matchNo: number;
  homeGoals: number;
  awayGoals: number;
  // knockout matches: which side advances. only needed when the predicted scoreline
  // is a draw (otherwise the leading side advances implicitly). side-based so picks
  // work even while the bracket slot is still unresolved.
  koPick?: "home" | "away";
  isBanker: boolean;
  // banker scope: "md1" | "md2" | "md3" for groups, stage key for knockouts —
  // one banker allowed per scope per user, enforced server-side
  bankerScope: string;
  createdAt: Date;
  updatedAt: Date;
}

const PredictionSchema = new Schema<IPrediction>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    matchNo: { type: Number, required: true },
    homeGoals: { type: Number, required: true, min: 0, max: 99 },
    awayGoals: { type: Number, required: true, min: 0, max: 99 },
    koPick: { type: String, enum: ["home", "away"] },
    isBanker: { type: Boolean, default: false },
    bankerScope: { type: String, required: true },
  },
  { timestamps: true }
);

PredictionSchema.index({ user: 1, matchNo: 1 }, { unique: true });
PredictionSchema.index({ matchNo: 1 });

const Prediction: Model<IPrediction> =
  (mongoose.models.Prediction as Model<IPrediction>) ||
  mongoose.model<IPrediction>("Prediction", PredictionSchema);

export default Prediction;
