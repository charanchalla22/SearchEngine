const express = require("express");
const router = express.Router();

const {
  adminLogin,
  getAdminMe,
  updateAdminProfile
} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.post("/login", adminLogin);

router.get("/me", authMiddleware, adminMiddleware, getAdminMe);

router.put("/profile", authMiddleware, adminMiddleware, updateAdminProfile);

module.exports = router;