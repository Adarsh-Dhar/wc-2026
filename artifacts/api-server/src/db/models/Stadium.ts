import mongoose, { Schema, Document } from "mongoose";

export interface IStadium extends Document {
  fifaName: string;
  realName: string;
  city: string;
  state?: string;
  country: string;
  capacity: number;
  nearestAirport: string;
  transit: string[];
  parking: string;
  entryRules: string[];
  prohibitedItems: string[];
  fanZonesNearby: string[];
  matches: string;
}

const StadiumSchema = new Schema<IStadium>({
  fifaName: { type: String, required: true, index: true },
  realName: { type: String, required: true },
  city: { type: String, required: true },
  state: String,
  country: { type: String, required: true },
  capacity: Number,
  nearestAirport: String,
  transit: [String],
  parking: String,
  entryRules: [String],
  prohibitedItems: [String],
  fanZonesNearby: [String],
  matches: String,
}, { timestamps: true });

StadiumSchema.index({ fifaName: "text", realName: "text", city: "text", country: "text" });

export const Stadium = mongoose.model<IStadium>("Stadium", StadiumSchema);
