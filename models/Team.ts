import mongoose, { Schema, type Model } from "mongoose";

export interface ITeam {
  _id: mongoose.Types.ObjectId;
  code: string; // FIFA-style 3-letter code, e.g. "BRA"
  name: string;
  flag: string; // flag emoji — the one sanctioned emoji in the app
  group: string; // "A".."L"
  darkHorseEligible: boolean;
}

const TeamSchema = new Schema<ITeam>({
  code: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  flag: { type: String, required: true },
  group: { type: String, required: true, match: /^[A-L]$/ },
  darkHorseEligible: { type: Boolean, default: true },
});

const Team: Model<ITeam> =
  (mongoose.models.Team as Model<ITeam>) || mongoose.model<ITeam>("Team", TeamSchema);

export default Team;
