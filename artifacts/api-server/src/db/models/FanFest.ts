import mongoose, { Schema, Document } from "mongoose";

export interface IFanFest extends Document {
  name: string;
  city: string;
  state?: string;
  country: string;
  stadiumNearby: string;
  location: string;
  access: string;
  admission: string;
  features: string[];
  notes: string;
}

const FanFestSchema = new Schema<IFanFest>({
  name: { type: String, required: true },
  city: { type: String, required: true },
  state: String,
  country: { type: String, required: true },
  stadiumNearby: String,
  location: String,
  access: String,
  admission: String,
  features: [String],
  notes: String,
}, { timestamps: true });

FanFestSchema.index({ name: "text", city: "text", country: "text", location: "text" });

export const FanFest = mongoose.model<IFanFest>("FanFest", FanFestSchema);
