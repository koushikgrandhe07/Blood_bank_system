const Inventory = require("../models/inventory");

const addInventory = async (req, res) => {
  try {
    const { bloodType, units } = req.body;
    const newEntry = new Inventory({ bloodType, units });
    await newEntry.save();
    res.status(201).json({ message: "Inventory added successfully" });
  } catch (err) {
    console.error("Add inventory error:", err);
    res.status(500).json({ message: "Failed to add inventory" });
  }
};

const getInventory = async (req, res) => {
  try {
    const items = await Inventory.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch inventory" });
  }
};

module.exports = { addInventory, getInventory };
