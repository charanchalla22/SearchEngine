
const express = require("express");
const router = express.Router();

const contentController = require("../controllers/contentController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Public content
router.get("/announcements", contentController.getAnnouncements);
router.get("/roadmap", contentController.getRoadmap);

// Protected admin operations
router.use(authMiddleware, adminMiddleware);

// Announcements
router.get("/admin/announcements", contentController.getAllAnnouncements);
router.post("/admin/announcements", contentController.saveAnnouncement);
router.delete("/admin/announcements/:id", contentController.deleteAnnouncement);

// Roadmap
router.get("/admin/roadmap", contentController.getAllRoadmap);
router.post("/admin/roadmap", contentController.saveRoadmap);
router.delete("/admin/roadmap/:id", contentController.deleteRoadmap);

// Broadcasts
router.get("/admin/broadcasts", contentController.getBroadcasts);
router.post("/admin/broadcasts", contentController.saveBroadcast);

// Email sending and SMTP status
router.get("/admin/email-status", contentController.getEmailStatus);
router.post("/admin/email/send", contentController.sendCampaignEmails);

// Email logs
router.get("/admin/email-logs", contentController.getEmailLogs);
router.post("/admin/email-logs", contentController.createEmailLogs);

// Activity logs
router.get("/admin/activity-logs", contentController.getActivityLogs);

// Platform settings
router.get("/admin/settings", contentController.getPlatformSettings);
router.put("/admin/settings", contentController.savePlatformSettings);

module.exports = router;
