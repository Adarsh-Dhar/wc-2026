import mongoose, { Schema, Document } from "mongoose";

export interface IMatch extends Document {
  matchLabel: string;
  teams: string[];
  date: string;
  time?: string;
  venue: string;
  city: string;
  country: string;
  stage: string;
  group?: string;
  notes?: string;
}

const MatchSchema = new Schema<IMatch>({
  matchLabel: { type: String, required: true },
  teams: [String],
  date: String,
  time: String,
  venue: String,
  city: String,
  country: String,
  stage: String,
  group: String,
  notes: String,
}, { timestamps: true });

MatchSchema.index({ teams: "text", matchLabel: "text", venue: "text" });
MatchSchema.index({ teams: 1 });
MatchSchema.index({ group: 1 });
MatchSchema.index({ stage: 1 });

export const Match = mongoose.model<IMatch>("Match", MatchSchema);
