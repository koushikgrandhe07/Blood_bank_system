const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

// Load environment variables from .env
dotenv.config();

// Import route files
const authRoutes = require("./routes/authRoutes");
const donorRoutes = require("./routes/donorroutes"); // Optional: if used
const userRoutes = require("./routes/userroutes");
const adminRoutes = require("./routes/adminroutes");
const recipientRoutes = require("./routes/recipientRoutes");

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Parse JSON bodies

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/donor", donorRoutes); // If this exists
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes); // Admin routes (inventory, users, requests)
app.use("/api/recipient", recipientRoutes);

// Base route
app.get("/", (req, res) => {
  res.send("🩸 Blood Bank API is running...");
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
