// server/controllers/adminController.js

const Inventory = require("../models/inventory");
const User = require("../models/User");
const Request = require("../models/request");

// Add new inventory
const addInventory = async (req, res) => {
  try {
    const { bloodType, units } = req.body;

    if (!bloodType || !units) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const inventory = new Inventory({ bloodType, units });
    await inventory.save();

    res.status(201).json({ message: "Inventory added successfully" });
  } catch (err) {
    console.error("Add inventory error:", err);
    res.status(500).json({ message: "Server error while adding inventory" });
  }
};

// Get all inventory
const getInventory = async (req, res) => {
  try {
    const inventory = await Inventory.find();
    res.json(inventory);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch inventory" });
  }
};

// Delete inventory
const deleteInventory = async (req, res) => {
  try {
    const { id } = req.params;
    await Inventory.findByIdAndDelete(id);
    res.json({ message: "Inventory deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete inventory" });
  }
};

// Get all registered users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

// Get all blood requests
const getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find().populate("user", "name email");
    const formatted = requests.map((r) => ({
      _id: r._id,
      userName: r.user?.name || "Unknown",
      bloodType: r.bloodType,
      location: r.location,
      status: r.status,
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch requests" });
  }
};

// Update blood request status
const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await Request.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json({ message: "Status updated", updated });
  } catch (err) {
    res.status(500).json({ message: "Failed to update request status" });
  }
};

module.exports = {
  addInventory,
  getInventory,
  deleteInventory,
  getAllUsers,
  getAllRequests,
  updateRequestStatus,
};
