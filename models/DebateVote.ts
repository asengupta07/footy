import mongoose, { Schema, type Model } from "mongoose";

export interface IDebateVote {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  debate: mongoose.Types.ObjectId;
  option: number;
  createdAt: Date;
  updatedAt: Date;
}

const DebateVoteSchema = new Schema<IDebateVote>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    debate: { type: Schema.Types.ObjectId, ref: "Debate", required: true },
    option: { type: Number, required: true },
  },
  { timestamps: true }
);

DebateVoteSchema.index({ user: 1, debate: 1 }, { unique: true });

const DebateVote: Model<IDebateVote> =
  (mongoose.models.DebateVote as Model<IDebateVote>) ||
  mongoose.model<IDebateVote>("DebateVote", DebateVoteSchema);

export default DebateVote;
