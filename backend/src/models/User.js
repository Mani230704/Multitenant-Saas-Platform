import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  tenantId: { type: String, index: true, required: true },
  email: { type: String, index: true, required: true },
  name: { type: String, default: "" },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "user"], default: "user" },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

UserSchema.index({ tenantId: 1, email: 1 }, { unique: true });

export const User = mongoose.model("User", UserSchema);
