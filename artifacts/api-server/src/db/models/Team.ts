import mongoose, { Schema, Document } from "mongoose";

export interface ITeam extends Document {
  country: string;
  group: string;
  confederation: string;
  worldCupAppearances: number;
  notes: string;
  visaWarning?: string;
}

const TeamSchema = new Schema<ITeam>({
  country: { type: String, required: true, index: true },
  group: { type: String, required: true },
  confederation: String,
  worldCupAppearances: Number,
  notes: String,
  visaWarning: String,
}, { timestamps: true });

TeamSchema.index({ country: "text" });

export const Team = mongoose.model<ITeam>("Team", TeamSchema);
