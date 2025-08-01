const express = require("express");
const {
  registerUser,
  loginUser,
  getProfile,
} = require("../controllers/authController");

const router = express.Router();

// ✅ Register route
router.post("/register", registerUser);

// ✅ Login route
router.post("/login", loginUser);

// ✅ Protected profile route
router.get("/me", getProfile);


module.exports = router;
