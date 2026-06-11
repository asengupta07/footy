import mongoose, { Schema, type Model } from "mongoose";

// 1v1 beef on a single match. both sides' match predictions are compared on points;
// winner takes the stake off the loser. tie = everyone goes home.
export interface IRivalry {
  _id: mongoose.Types.ObjectId;
  challenger: mongoose.Types.ObjectId;
  opponent: mongoose.Types.ObjectId;
  matchNo: number;
  stake: number;
  trashTalk: string;
  status: "pending" | "accepted" | "declined" | "settled" | "void";
  winner?: mongoose.Types.ObjectId | null; // null = tie after settle
  createdAt: Date;
  updatedAt: Date;
}

const RivalrySchema = new Schema<IRivalry>(
  {
    challenger: { type: Schema.Types.ObjectId, ref: "User", required: true },
    opponent: { type: Schema.Types.ObjectId, ref: "User", required: true },
    matchNo: { type: Number, required: true },
    stake: { type: Number, required: true, min: 5, max: 25 },
    trashTalk: { type: String, default: "", maxlength: 140 },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined", "settled", "void"],
      default: "pending",
    },
    winner: { type: Schema.Types.ObjectId, ref: "User", default: undefined },
  },
  { timestamps: true }
);

RivalrySchema.index({ matchNo: 1, status: 1 });

const Rivalry: Model<IRivalry> =
  (mongoose.models.Rivalry as Model<IRivalry>) ||
  mongoose.model<IRivalry>("Rivalry", RivalrySchema);

export default Rivalry;
