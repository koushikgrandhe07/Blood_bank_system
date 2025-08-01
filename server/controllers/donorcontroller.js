const express = require("express");
const router = express.Router();
const User = require("../models/User"); // You named the model Donor before
const authenticate = require("../middleware/authenticate"); // Use only this one

// ✅ GET donor profile
router.get("/profile", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ UPDATE donor profile
router.put("/profile", authenticate, async (req, res) => {
  try {
    const { name, age, bloodType } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user.id,
      { name, age, bloodType },
      { new: true }
    ).select("-password");
    res.json(updated);
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ message: "Failed to update profile" });
  }
});

// POST /api/donor/eligibility
router.post("/eligibility", (req, res) => {
  const { age, weight, lastDonationDate } = req.body;

  if (!age || !weight || !lastDonationDate) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const daysSinceLastDonation = Math.floor(
    (Date.now() - new Date(lastDonationDate)) / (1000 * 60 * 60 * 24)
  );

  const isEligible = age >= 18 && weight >= 50 && daysSinceLastDonation >= 90;

  res.json({ eligible: isEligible });
});

module.exports = router;
