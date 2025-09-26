import mongoose from "mongoose";
const { Schema } = mongoose;

const BlockedIpSchema = new Schema(
  {
    ip: { type: String, required: true },
    deviceId: { type: String, required: true },
    email: { type: String, required: true },
    emailsIntentados: { type: Array, required: true },
    blockTime: { type: Date, default: Date.now() },
  },
  { timestamps: true }
);

export const BlockedIp = mongoose.model("BlockedIp", BlockedIpSchema);
