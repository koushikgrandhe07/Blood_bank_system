const express = require("express");
const router = express.Router();
const {
  addInventory,
  getInventory,
  deleteInventory,
} = require("../controllers/admincontroller");
const verifyAdminToken = require("../middleware/verifyadmintoken");

router.post("/", addInventory);
router.get("/", getInventory);
router.post("/", verifyAdminToken, addInventory);
router.get("/", verifyAdminToken, getInventory);
router.delete("/:id", verifyAdminToken, deleteInventory);

module.exports = router;
