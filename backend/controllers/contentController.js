
const Announcement = require("../models/Announcement");
const Roadmap = require("../models/Roadmap");
const Broadcast = require("../models/Broadcast");
const EmailLog = require("../models/EmailLog");
const ActivityLog = require("../models/ActivityLog");
const PlatformSettings = require("../models/PlatformSettings");
const Waitlist = require("../models/Waitlist");

const {
  sendEmail,
  isSmtpConfigured
} = require("../services/emailService");

const getAdmin = (req) => ({
  uid: req.user?._id?.toString() || "",
  name: req.user?.fullName || req.user?.name || "",
});

const logActivity = async (req, action, entityType, entityId = "", details = "") => {
  const admin = getAdmin(req);

  await ActivityLog.create({
    adminUid: admin.uid,
    adminName: admin.name,
    action,
    entityType,
    entityId: String(entityId),
    details,
  });
};

const escapeHtml = (value = "") => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const createEmailHtml = (bodyText, includeUnsubscribe) => {
  const safeBody = escapeHtml(bodyText).replace(/\r?\n/g, "<br>");

  return `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222;">
      <div>${safeBody}</div>
      <hr style="margin-top:30px;border:0;border-top:1px solid #ddd;">
      <p style="font-size:12px;color:#777;">
        You are receiving this email from SearchEngine.
        ${includeUnsubscribe
          ? "You can manage your email preferences through your waitlist account."
          : ""}
      </p>
    </div>
  `;
};

// ANNOUNCEMENTS

exports.getAnnouncements = async (req, res, next) => {
  try {
    const items = await Announcement.find({ status: "published" })
      .sort({ publishedAt: -1 });

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.getAllAnnouncements = async (req, res, next) => {
  try {
    const items = await Announcement.find().sort({ updatedAt: -1 });

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.saveAnnouncement = async (req, res, next) => {
  try {
    const { id, ...input } = req.body;

    const item = id
      ? await Announcement.findByIdAndUpdate(id, input, {
          new: true,
          runValidators: true
        })
      : await Announcement.create(input);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found"
      });
    }

    await logActivity(
      req,
      id ? "announcement_updated" : "announcement_created",
      "announcement",
      item._id
    );

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

exports.deleteAnnouncement = async (req, res, next) => {
  try {
    const item = await Announcement.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found"
      });
    }

    await logActivity(
      req,
      "announcement_deleted",
      "announcement",
      req.params.id
    );

    res.json({
      success: true,
      message: "Announcement deleted"
    });
  } catch (error) {
    next(error);
  }
};

// ROADMAP

exports.getRoadmap = async (req, res, next) => {
  try {
    const items = await Roadmap.find({ isPublished: true })
      .sort({ displayOrder: 1 });

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.getAllRoadmap = async (req, res, next) => {
  try {
    const items = await Roadmap.find().sort({ displayOrder: 1 });

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.saveRoadmap = async (req, res, next) => {
  try {
    const { id, ...input } = req.body;

    const item = id
      ? await Roadmap.findByIdAndUpdate(id, input, {
          new: true,
          runValidators: true
        })
      : await Roadmap.create(input);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Roadmap item not found"
      });
    }

    await logActivity(
      req,
      id ? "roadmap_updated" : "roadmap_created",
      "roadmap",
      item._id
    );

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

exports.deleteRoadmap = async (req, res, next) => {
  try {
    const item = await Roadmap.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Roadmap item not found"
      });
    }

    await logActivity(
      req,
      "roadmap_deleted",
      "roadmap",
      req.params.id
    );

    res.json({
      success: true,
      message: "Roadmap item deleted"
    });
  } catch (error) {
    next(error);
  }
};

// BROADCASTS

exports.getBroadcasts = async (req, res, next) => {
  try {
    const items = await Broadcast.find().sort({ createdAt: -1 });

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.saveBroadcast = async (req, res, next) => {
  try {
    const { id, ...input } = req.body;

    const item = id
      ? await Broadcast.findByIdAndUpdate(id, input, {
          new: true,
          runValidators: true
        })
      : await Broadcast.create(input);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Broadcast not found"
      });
    }

    await logActivity(
      req,
      id ? "broadcast_updated" : "broadcast_created",
      "broadcast",
      item._id
    );

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// EMAIL STATUS

exports.getEmailStatus = async (req, res) => {
  res.json({
    success: true,
    data: {
      smtpConfigured: isSmtpConfigured(),
      senderAddress: process.env.SMTP_USER || ""
    }
  });
};

// SEND TEST EMAIL AND BROADCAST EMAILS

exports.sendCampaignEmails = async (req, res, next) => {
  try {
    const {
      mode,
      subject,
      bodyText,
      recipients,
      includeUnsubscribe = true
    } = req.body;

    if (!subject?.trim() || !bodyText?.trim()) {
      return res.status(400).json({
        success: false,
        error: "Subject and email content are required."
      });
    }

    if (!isSmtpConfigured()) {
      return res.status(503).json({
        success: false,
        smtpConfigured: false,
        error: "SMTP is not configured. Check the backend environment variables."
      });
    }

    // TEST EMAIL: recipient is taken from the authenticated admin account.
    if (mode === "test_email") {
      const adminEmail = req.user?.email;

      if (!adminEmail) {
        return res.status(400).json({
          success: false,
          error: "The logged-in admin does not have an email address."
        });
      }

      await sendEmail({
        to: adminEmail,
        subject: subject.trim(),
        text: bodyText,
        html: createEmailHtml(bodyText, false)
      });

      await EmailLog.create({
        recipientEmail: adminEmail,
        recipientId: req.user._id.toString(),
        status: "sent",
        sentAt: new Date()
      });

      await logActivity(
        req,
        "test_email_sent",
        "email",
        "",
        `Test email sent to ${adminEmail}`
      );

      return res.json({
        success: true,
        smtpConfigured: true,
        message: `Test email sent to ${adminEmail}.`
      });
    }

    // BROADCAST EMAILS
    if (mode !== "broadcast_batch") {
      return res.status(400).json({
        success: false,
        error: "Invalid email sending mode."
      });
    }

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({
        success: false,
        error: "No recipients were provided."
      });
    }

    if (recipients.length > 50) {
      return res.status(400).json({
        success: false,
        error: "A maximum of 50 recipients is allowed per batch."
      });
    }

    const applicantIds = recipients
      .map((recipient) => String(recipient.id || ""))
      .filter(Boolean);

    const applicants = await Waitlist.find({
      applicantId: { $in: applicantIds }
    });

    const applicantMap = new Map(
      applicants.map((applicant) => [
        applicant.applicantId,
        applicant
      ])
    );

    const results = [];

    for (const recipient of recipients) {
      const applicant = applicantMap.get(String(recipient.id || ""));

      // Verify recipient identity against MongoDB.
      if (
        !applicant ||
        applicant.email.toLowerCase() !==
          String(recipient.email || "").trim().toLowerCase()
      ) {
        results.push({
          recipientId: String(recipient.id || ""),
          recipientEmail: String(recipient.email || ""),
          status: "failed",
          lastError: "Recipient could not be verified."
        });

        continue;
      }

      // Respect announcement email preferences.
      if (applicant.emailPreferences?.announcements === false) {
        results.push({
          recipientId: applicant.applicantId,
          recipientEmail: applicant.email,
          status: "skipped_unsubscribed"
        });

        await EmailLog.create({
          recipientEmail: applicant.email,
          recipientId: applicant.applicantId,
          status: "skipped_unsubscribed"
        });

        continue;
      }

      try {
        await sendEmail({
          to: applicant.email,
          subject: subject.trim(),
          text: bodyText,
          html: createEmailHtml(bodyText, includeUnsubscribe)
        });

        results.push({
          recipientId: applicant.applicantId,
          recipientEmail: applicant.email,
          status: "sent"
        });

        await EmailLog.create({
          recipientEmail: applicant.email,
          recipientId: applicant.applicantId,
          status: "sent",
          sentAt: new Date()
        });
      } catch (emailError) {
        results.push({
          recipientId: applicant.applicantId,
          recipientEmail: applicant.email,
          status: "failed",
          lastError: emailError.message
        });

        await EmailLog.create({
          recipientEmail: applicant.email,
          recipientId: applicant.applicantId,
          status: "failed",
          lastError: emailError.message
        });
      }
    }

    await logActivity(
      req,
      "broadcast_emails_dispatched",
      "email",
      "",
      `Processed ${results.length} broadcast recipients.`
    );

    return res.json({
      success: true,
      smtpConfigured: true,
      results
    });
  } catch (error) {
    next(error);
  }
};

// EMAIL LOGS

exports.getEmailLogs = async (req, res, next) => {
  try {
    const items = await EmailLog.find()
      .sort({ createdAt: -1 })
      .limit(500);

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.createEmailLogs = async (req, res, next) => {
  try {
    const logs = Array.isArray(req.body.logs) ? req.body.logs : [];

    if (!logs.length) {
      return res.status(400).json({
        success: false,
        message: "Logs are required"
      });
    }

    const items = await EmailLog.insertMany(logs);

    res.status(201).json({
      success: true,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

// ACTIVITY LOGS

exports.getActivityLogs = async (req, res, next) => {
  try {
    const items = await ActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(500);

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

// PLATFORM SETTINGS

exports.getPlatformSettings = async (req, res, next) => {
  try {
    let settings = await PlatformSettings.findOne({ key: "platform" });

    if (!settings) {
      settings = await PlatformSettings.create({ key: "platform" });
    }

    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.savePlatformSettings = async (req, res, next) => {
  try {
    const allowed = {
      senderAddress: req.body.senderAddress,
      dailyQuotaLimit: req.body.dailyQuotaLimit,
      dailyEmailsSent: req.body.dailyEmailsSent,
      notifyOnSpike: req.body.notifyOnSpike,
    };

    Object.keys(allowed).forEach((key) => {
      if (allowed[key] === undefined) {
        delete allowed[key];
      }
    });

    const settings = await PlatformSettings.findOneAndUpdate(
      { key: "platform" },
      { $set: allowed },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    await logActivity(
      req,
      "settings_updated",
      "settings",
      settings._id
    );

    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};
