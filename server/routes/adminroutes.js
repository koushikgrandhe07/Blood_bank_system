const express = require("express");
const router = express.Router();
const {
  addInventory,
  getInventory,
  deleteInventory,
  getAllUsers,
  getAllRequests,
  updateRequestStatus,
} = require("../controllers/admincontroller");

const { authenticate, isAdmin } = require("../middleware/authmiddleware");
const RecipientRequest = require("../models/recipientrequest");
const User = require("../models/User");

// 📦 Inventory
router.post("/inventory", authenticate, isAdmin, addInventory);
router.get("/inventory", authenticate, isAdmin, getInventory);
router.delete("/inventory/:id", authenticate, isAdmin, deleteInventory);

// 👥 Users
router.get("/users", authenticate, isAdmin, getAllUsers);

// 🩸 All Blood Requests (Admin Panel)
router.get("/requests", authenticate, isAdmin, getAllRequests);
router.put("/requests/:id", authenticate, isAdmin, updateRequestStatus);

// ✅ Welcome admin test route
router.get("/admin-data", authenticate, isAdmin, (req, res) => {
  res.json({ message: "Welcome Admin!" });
});

// 🆕 Get only pending blood requests
router.get("/pending-requests", authenticate, isAdmin, async (req, res) => {
  try {
    const requests = await RecipientRequest.find({
      status: "Pending",
    }).populate("userId", "name email");
    res.json(requests);
  } catch (err) {
    console.error("Error fetching pending requests:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ✅ Approve / Reject status update
router.put("/update-request/:id", authenticate, isAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const request = await RecipientRequest.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!request) return res.status(404).json({ message: "Request not found" });

    res.json({ message: "Status updated", request });
  } catch (err) {
    console.error("Error updating status:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/admin/requests/:id/approve
router.put("/requests/:id/approve", authenticate, isAdmin, async (req, res) => {
  try {
    await RecipientRequest.findByIdAndUpdate(req.params.id, {
      status: "Approved",
    });
    res.json({ message: "Request approved" });
  } catch (err) {
    res.status(500).json({ message: "Error approving request" });
  }
});

// PUT /api/admin/requests/:id/reject
router.put("/requests/:id/reject", authenticate, isAdmin, async (req, res) => {
  try {
    await RecipientRequest.findByIdAndUpdate(req.params.id, {
      status: "Rejected",
    });
    res.json({ message: "Request rejected" });
  } catch (err) {
    res.status(500).json({ message: "Error rejecting request" });
  }
});

module.exports = router;
