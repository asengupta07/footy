import mongoose, { Schema, type Model } from "mongoose";

export interface UserProfile {
  avatarGradient: string;
  bannerGradient: string;
  favoriteTeam: string;
  kitNumber: number;
  title: string;
  bio: string;
}

export interface IUser {
  _id: mongoose.Types.ObjectId;
  username: string;
  displayName: string;
  passwordHash: string;
  role: "admin" | "player";
  profile: UserProfile;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
      match: /^[a-z0-9_]+$/,
    },
    displayName: { type: String, required: true, trim: true, maxlength: 30 },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "player"], default: "player" },
    profile: {
      avatarGradient: { type: String, default: "pitch" },
      bannerGradient: { type: String, default: "vio" },
      favoriteTeam: { type: String, default: "" },
      kitNumber: { type: Number, default: 10, min: 1, max: 99 },
      title: { type: String, default: "rookie" },
      bio: { type: String, default: "", maxlength: 140 },
    },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>("User", UserSchema);

export default User;
