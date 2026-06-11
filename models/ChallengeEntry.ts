import mongoose, { Schema, type Model } from "mongoose";

export interface IChallengeEntry {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  challenge: mongoose.Types.ObjectId;
  option: number; // index into challenge.options
  createdAt: Date;
  updatedAt: Date;
}

const ChallengeEntrySchema = new Schema<IChallengeEntry>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    challenge: { type: Schema.Types.ObjectId, ref: "Challenge", required: true },
    option: { type: Number, required: true },
  },
  { timestamps: true }
);

ChallengeEntrySchema.index({ user: 1, challenge: 1 }, { unique: true });

const ChallengeEntry: Model<IChallengeEntry> =
  (mongoose.models.ChallengeEntry as Model<IChallengeEntry>) ||
  mongoose.model<IChallengeEntry>("ChallengeEntry", ChallengeEntrySchema);

export default ChallengeEntry;
