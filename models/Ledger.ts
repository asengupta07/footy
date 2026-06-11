import mongoose, { Schema, type Model } from "mongoose";
import type { Phase } from "@/lib/constants";

// single source of truth for every point in the game.
// settling any source is idempotent: wipe entries for (source, refId), recompute, insert.
export interface ILedger {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  source: "match" | "special" | "challenge" | "debate" | "rivalry" | "badge";
  refId: string; // matchNo as string, or the ObjectId string of the source doc, or badge key
  points: number;
  label: string; // human-readable receipt, e.g. "exact score: BRA 2-0 MAR (banker)"
  phase: Phase;
  createdAt: Date;
}

const LedgerSchema = new Schema<ILedger>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    source: {
      type: String,
      required: true,
      enum: ["match", "special", "challenge", "debate", "rivalry", "badge"],
    },
    refId: { type: String, required: true },
    points: { type: Number, required: true },
    label: { type: String, required: true },
    phase: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LedgerSchema.index({ user: 1 });
LedgerSchema.index({ source: 1, refId: 1 });

const Ledger: Model<ILedger> =
  (mongoose.models.Ledger as Model<ILedger>) ||
  mongoose.model<ILedger>("Ledger", LedgerSchema);

export default Ledger;
