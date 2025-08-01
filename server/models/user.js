const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["admin", "donor", "recipient"],
    default: "donor",
  },
  age: Number,
  bloodType: String,
});

module.exports = mongoose.model("User", userSchema);
