import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
  },
  { timestamps: true },
);
const sessionSchema = new Schema({
  _id: { type: String, required: true },
  userId: { type: Schema.Types.ObjectId, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});
const challengeSchema = new Schema({
  _id: { type: String, required: true },
  email: { type: String, required: true },
  name: { type: String, required: true },
  digest: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});
const rateSchema = new Schema({
  _id: { type: String, required: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});
const contentSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    category: { type: String, default: "" },
    sections: [{ _id: false, heading: String, paragraphs: [String] }],
  },
  { _id: false },
);
const articleSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    ownerId: { type: Schema.Types.ObjectId, required: true, index: true },
    author: { type: String, required: true },
    content: { type: contentSchema, required: true },
    status: {
      type: String,
      enum: ["draft", "pending", "changes_requested", "published"],
      default: "draft",
      index: true,
    },
    feedback: { type: String, default: "" },
    version: { type: Number, default: 0 },
    published: { type: contentSchema, default: null },
    publishedAt: Date,
    modifiedAt: Date,
    reviewedBy: Schema.Types.ObjectId,
    reviewedAt: Date,
  },
  { timestamps: true },
);

export const EditorialUser =
  mongoose.models.EditorialUser || mongoose.model("EditorialUser", userSchema);
export const EditorialSession =
  mongoose.models.EditorialSession ||
  mongoose.model("EditorialSession", sessionSchema);
export const EditorialChallenge =
  mongoose.models.EditorialChallenge ||
  mongoose.model("EditorialChallenge", challengeSchema);
export const EditorialRate =
  mongoose.models.EditorialRate || mongoose.model("EditorialRate", rateSchema);
export const EditorialArticle =
  mongoose.models.EditorialArticle ||
  mongoose.model("EditorialArticle", articleSchema);
