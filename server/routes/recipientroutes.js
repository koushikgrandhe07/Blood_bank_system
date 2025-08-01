const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/authmiddleware");
const RecipientRequest = require("../models/recipientrequest"); // Make sure this model exists

// POST /api/recipient/request
router.post("/request", authenticate, async (req, res) => {
  try {
    const { bloodType, urgency, location, reason } = req.body;
    const newRequest = new RecipientRequest({
      userId: req.user.id,
      bloodType,
      urgency,
      location,
      reason,
      status: "Pending", // default status
      requestedAt: new Date(),
    });
    await newRequest.save();
    res.status(201).json({ message: "Blood request submitted successfully" });
  } catch (err) {
    console.error("Error submitting blood request:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
