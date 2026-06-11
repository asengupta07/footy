import mongoose, { Schema, type Model } from "mongoose";

export interface IUserBadge {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  badgeKey: string;
  earnedAt: Date;
}

const UserBadgeSchema = new Schema<IUserBadge>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  badgeKey: { type: String, required: true },
  earnedAt: { type: Date, default: () => new Date() },
});

UserBadgeSchema.index({ user: 1, badgeKey: 1 }, { unique: true });

const UserBadge: Model<IUserBadge> =
  (mongoose.models.UserBadge as Model<IUserBadge>) ||
  mongoose.model<IUserBadge>("UserBadge", UserBadgeSchema);

export default UserBadge;
