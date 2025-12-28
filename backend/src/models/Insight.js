import mongoose from "mongoose";

const InsightSchema = new mongoose.Schema({
  tenantId: { type: String, index: true, required: true },
  weekStartISO: { type: String, index: true, required: true }, // YYYY-MM-DD
  weekEndISO: { type: String, required: true },
  summaryMarkdown: { type: String, default: "" },
  metrics: { type: Object, default: {} }
}, { timestamps: true });

InsightSchema.index({ tenantId: 1, weekStartISO: 1 }, { unique: true });

export const Insight = mongoose.model("Insight", InsightSchema);
