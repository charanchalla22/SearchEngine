const express = require("express");
const router = express.Router();

const {
  joinWaitlist,
  getWaitlistStatus,
  lookupWaitlistApplicant,
  getAllApplicants,
  getApplicantHistory,
  updateApplicant,
  bulkUpdateApplicants,
  deleteApplicant,
  updateEmailPreferences
} = require("../controllers/waitlistController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Public routes
router.post("/join", joinWaitlist);
router.post("/lookup", lookupWaitlistApplicant);

// Authenticated applicant routes
router.get("/status", authMiddleware, getWaitlistStatus);
router.patch(
  "/preferences/:applicantId",
  authMiddleware,
  updateEmailPreferences
);

// Protected admin routes
router.use("/admin", authMiddleware, adminMiddleware);

router.get("/admin", getAllApplicants);
router.get("/admin/:applicantId/history", getApplicantHistory);
router.patch("/admin/bulk", bulkUpdateApplicants);
router.patch("/admin/:id", updateApplicant);
router.delete("/admin/:id", deleteApplicant);

module.exports = router;