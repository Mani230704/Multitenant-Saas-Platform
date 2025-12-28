import mongoose from "mongoose";

const options = { discriminatorKey: "eventType", timestamps: true };

const UsageLogSchema = new mongoose.Schema({
  tenantId: { type: String, index: true, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  route: { type: String, default: "" },
  ip: { type: String, default: "" },
  meta: { type: Object, default: {} }
}, options);

export const UsageLog = mongoose.model("UsageLog", UsageLogSchema);

// Discriminator: API_CALL
export const ApiCallLog = UsageLog.discriminator("API_CALL", new mongoose.Schema({
  method: { type: String, default: "GET" },
  status: { type: Number, default: 200 },
  latencyMs: { type: Number, default: 0 }
}, options));

// Discriminator: PAGE_VIEW
export const PageViewLog = UsageLog.discriminator("PAGE_VIEW", new mongoose.Schema({
  page: { type: String, default: "" },
  durationSec: { type: Number, default: 0 }
}, options));
