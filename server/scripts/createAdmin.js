// scripts/createAdmin.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
require("dotenv").config();

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ role: "admin" });

  if (existing) {
    console.log("❌ Admin already exists");
    return process.exit();
  }

  const hashed = await bcrypt.hash("admin1234", 10);
  const admin = new User({
    name: "Admin",
    email: "admin@bloodbank.com",
    password: hashed,
    role: "admin",
  });

  await admin.save();
  console.log("✅ Admin created successfully");
  process.exit();
}

createAdmin();
