import mongoose, { Schema, Document } from "mongoose";

export interface IVisaRule extends Document {
  nationality: string;
  usTravelBan: boolean;
  visaBondRequired: boolean;
  visaBondAmount?: string;
  canAttendUSA: boolean;
  canAttendCanada: boolean;
  canAttendMexico: boolean;
  notes: string[];
  embassyContact?: string;
  recommendation: string;
}

const VisaRuleSchema = new Schema<IVisaRule>({
  nationality: { type: String, required: true, index: true },
  usTravelBan: { type: Boolean, default: false },
  visaBondRequired: { type: Boolean, default: false },
  visaBondAmount: String,
  canAttendUSA: { type: Boolean, default: true },
  canAttendCanada: { type: Boolean, default: true },
  canAttendMexico: { type: Boolean, default: true },
  notes: [String],
  embassyContact: String,
  recommendation: String,
}, { timestamps: true });

VisaRuleSchema.index({ nationality: "text" });
VisaRuleSchema.index({ usTravelBan: 1 });
VisaRuleSchema.index({ visaBondRequired: 1 });

export const VisaRule = mongoose.model<IVisaRule>("VisaRule", VisaRuleSchema);
