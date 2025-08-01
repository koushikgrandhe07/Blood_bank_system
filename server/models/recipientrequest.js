const mongoose = require("mongoose");

const recipientRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  bloodType: { type: String, required: true },
  urgency: { type: String, required: true },
  location: { type: String, required: true },
  reason: { type: String, required: true },
  status: { type: String, default: "Pending" },
  requestedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("RecipientRequest", recipientRequestSchema);
