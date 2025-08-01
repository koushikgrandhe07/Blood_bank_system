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

// ✅ Check eligibility (GET using profile)
router.get("/eligibility", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const age = user.age;
    const weight = user.weight || 60; // Default or stored in schema if available
    const lastDonation = new Date(user.lastDonationDate || "2000-01-01");
    const daysSinceLastDonation = Math.floor(
      (Date.now() - lastDonation) / (1000 * 60 * 60 * 24)
    );

    const eligible = age >= 18 && weight >= 50 && daysSinceLastDonation >= 90;
    const reason = !eligible
      ? age < 18
        ? "Age must be 18 or older"
        : weight < 50
        ? "Weight must be 50kg or more"
        : "Must wait 90 days between donations"
      : null;

    res.json({ eligible, reason, daysSinceLastDonation });
  } catch (err) {
    console.error("Eligibility error:", err);
    res.status(500).json({ message: "Failed to check eligibility" });
  }
});

// ✅ Schedule donation (POST /api/donor/donate)
router.post("/donate", authenticate, async (req, res) => {
  try {
    const { bloodType, donationDate, location, healthStatus } = req.body;

    if (!bloodType || !donationDate || !location || !healthStatus) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // You might want to save this in a separate Donation model
    console.log("✅ Donation request received from donor:", req.user.id);

    res.status(200).json({ message: "Donation request received!" });
  } catch (err) {
    console.error("Donation error:", err);
    res.status(500).json({ message: "Server error while scheduling donation" });
  }
});

module.exports = router;
