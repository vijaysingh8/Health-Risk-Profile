import mongoose from "mongoose";

const ProfileSchema = new mongoose.Schema({
  answers: Object,
  factors: [String],
  risk_level: String,
  score: Number,
  recommendations: [String],
  confidence: Number,
}, { timestamps: true });

export default mongoose.model("Profile", ProfileSchema);
