const crypto = require("crypto");
const Waitlist = require("../models/Waitlist");
const WaitlistHistory = require("../models/WaitlistHistory");
const ActivityLog = require("../models/ActivityLog");
const { sendEmail } = require("../services/emailService");

// Generate a unique applicant ID
const generateApplicantId = (email) =>
  crypto.createHash("sha256").update(email).digest("hex");

// Generate a reference ID
const generateReferenceId = () => "SE-" + new Date().getFullYear() + "-" + crypto.randomInt(100000, 1000000);

// Escape HTML values used in email templates
const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });

// Send acceptance or rejection email
const sendStatusNotificationEmail = async (applicant, status) => {
  if (!["Accepted", "Verified", "Rejected"].includes(status)) {
    console.log("[WAITLIST EMAIL] Skipped. Unsupported status:", status);

    return {
      sent: false,
      reason: "No email required for this status."
    };
  }

  if (
    typeof applicant.email !== "string" ||
    !applicant.email.trim()
  ) {
    throw new Error("Applicant email address is missing.");
  }

  const maskedEmail = applicant.email.replace(
    /^(.{2}).*(@.*)$/,
    "$1***$2"
  );

  console.log(
    `[WAITLIST EMAIL] Sending ${status} notification to ${maskedEmail}`
  );

  const name = escapeHtml(applicant.fullName);
  const referenceId = escapeHtml(applicant.referenceId);

  let subject;
  let heading;
  let message;
  let textMessage;

  if (["Accepted", "Verified"].includes(status)) {
    subject = "SearchEngine - Your Waitlist Application Has Been Accepted";
    heading = "Your application has been accepted!";

    message = `
      <p>We are pleased to inform you that your application to join the
      SearchEngine waitlist has been accepted.</p>
      <p>Thank you for your interest in SearchEngine. We appreciate
      your patience and look forward to keeping you updated.</p>
      <p>We will contact you with further information and next steps
      when they are available.</p>
    `;

    textMessage = `
Hello ${applicant.fullName},

We are pleased to inform you that your application to join the SearchEngine waitlist has been accepted.

Reference ID: ${applicant.referenceId}

Thank you for your interest in SearchEngine. We will contact you with further information and next steps when they are available.

Regards,
SearchEngine Team
    `;
  } else {
    subject = "SearchEngine - Update Regarding Your Waitlist Application";
    heading = "Update on your application";

    message = `
      <p>Thank you for your interest in joining the SearchEngine waitlist.</p>
      <p>After reviewing your application, we regret to inform you that
      your application has not been accepted at this time.</p>
      <p>We appreciate your time and interest in SearchEngine.</p>
    `;

    textMessage = `
Hello ${applicant.fullName},

Thank you for your interest in joining the SearchEngine waitlist.

After reviewing your application, we regret to inform you that your application has not been accepted at this time.

Reference ID: ${applicant.referenceId}

We appreciate your time and interest in SearchEngine.

Regards,
SearchEngine Team
    `;
  }

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #222;">
      <h2>${heading}</h2>

      <p>Hello ${name},</p>

      ${message}

      <div style="margin: 24px 0; padding: 16px; background: #f4f4f4; border-radius: 8px;">
        <p style="margin: 0;">Your reference ID:</p>
        <strong>${referenceId}</strong>
      </div>

      <p>Regards,<br/><strong>SearchEngine Team</strong></p>
    </div>
  `;

  try {
    const info = await sendEmail({
      to: applicant.email,
      subject,
      html,
      text: textMessage
    });

    console.log("[WAITLIST EMAIL] SMTP accepted the message.");
    console.log("[WAITLIST EMAIL] Message ID:", info.messageId);
    console.log("[WAITLIST EMAIL] SMTP response:", info.response);

    return {
      sent: true,
      recipient: applicant.email,
      status,
      messageId: info.messageId
    };
  } catch (error) {
    console.error("[WAITLIST EMAIL] Sending failed:", error.message);
    console.error("[WAITLIST EMAIL] Error code:", error.code || "Unknown");
    console.error("[WAITLIST EMAIL] SMTP response:", error.response || "No response");

    throw error;
  }
};

// Public: Register applicant
const joinWaitlist = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      organization,
      role,
      useCase,
      deploymentInterest,
      message,
      notes,
      consent,
      registrationSource
    } = req.body;

    if (!fullName || !email || consent !== true) {
      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Name, email and consent are required."
        }
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Waitlist.findOne({ email: normalizedEmail });

    if (existing) {
      return res.status(200).json({
        applicantId: existing.applicantId,
        referenceId: existing.referenceId,
        status: existing.status,
        alreadyRegistered: true,
        registeredAt: existing.createdAt
      });
    }

    const applicantId = generateApplicantId(normalizedEmail);

    const entry = await Waitlist.create({
      applicantId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      organization: organization || "",
      role: role || "",
      useCase: useCase || "",
      deploymentInterest: deploymentInterest || "",
      message: message || notes || "",
      notes: notes || message || "",
      consent: true,
      referenceId: generateReferenceId(),
      status: "Pending",
      emailVerified: false,
      adminNotes: "",
      registrationSource: registrationSource || "landing-waitlist",
      emailPreferences: {
        essential: true,
        roadmap: true,
        announcements: true
      }
    });

    return res.status(201).json({
      applicantId: entry.applicantId,
      referenceId: entry.referenceId,
      status: entry.status,
      emailPreferences: entry.emailPreferences,
      alreadyRegistered: false,
      registeredAt: entry.createdAt
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: {
          code: "CONFLICT",
          message: "This email is already registered."
        }
      });
    }

    next(error);
  }
};

// Public: Get authenticated applicant status
const getWaitlistStatus = async (req, res, next) => {
  try {
    const entry = await Waitlist.findOne({
      email: req.user.email
    });

    if (!entry) {
      return res.json({
        registered: false,
        status: "not_registered"
      });
    }

    const peopleAhead = await Waitlist.countDocuments({
      createdAt: { $lt: entry.createdAt },
      status: {
        $in: ["Pending", "Under Review", "waiting", "under_review"]
      }
    });

    return res.json({
      registered: true,
      applicantId: entry.applicantId,
      referenceId: entry.referenceId,
      status: entry.status,
      role: entry.role,
      emailVerified: entry.emailVerified,
      emailPreferences: entry.emailPreferences,
      position: peopleAhead + 1,
      peopleAhead,
      registeredAt: entry.createdAt,
      invitationSentAt: entry.invitationSentAt
    });
  } catch (error) {
    next(error);
  }
};

// Public: Look up applicant using email and reference ID
const lookupWaitlistApplicant = async (req, res, next) => {
  try {
    const { email, referenceId } = req.body;

    if (
      typeof email !== "string" ||
      typeof referenceId !== "string" ||
      !email.trim() ||
      !referenceId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and reference ID are required."
      });
    }

    const applicant = await Waitlist.findOne({
      email: email.trim().toLowerCase(),
      referenceId: referenceId.trim().toUpperCase()
    });

    if (!applicant) {
      return res.json({
        registered: false
      });
    }

    const peopleAhead = await Waitlist.countDocuments({
      createdAt: { $lt: applicant.createdAt },
      status: {
        $in: ["Pending", "Under Review", "waiting", "under_review"]
      }
    });

    return res.json({
      registered: true,
      applicantId: applicant.applicantId,
      referenceId: applicant.referenceId,
      role: applicant.role,
      status: applicant.status,
      emailVerified: applicant.emailVerified,
      emailPreferences: applicant.emailPreferences,
      createdAt: applicant.createdAt,
      updatedAt: applicant.updatedAt,
      position: peopleAhead + 1,
      peopleAhead
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Fetch all applicants
const getAllApplicants = async (req, res, next) => {
  try {
    const applicants = await Waitlist.find()
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      data: applicants.map((item) => ({
        ...item,
        id: item._id.toString()
      }))
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Fetch applicant history
const getApplicantHistory = async (req, res, next) => {
  try {
    const history = await WaitlistHistory.find({
      applicantId: req.params.applicantId
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      data: history.map((item) => ({
        ...item,
        id: item._id.toString(),
        timestamp: item.createdAt
      }))
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Update one applicant
const updateApplicant = async (req, res, next) => {
  try {
    const { status, adminNotes, reason } = req.body;
    const id = req.params.id;

    const applicant = await Waitlist.findOne({
      $or: [
        ...(/^[0-9a-fA-F]{24}$/.test(id) ? [{ _id: id }] : []),
        { applicantId: id }
      ]
    });

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found."
      });
    }

    const previousStatus = applicant.status;
    const statusChanged = status !== undefined && status !== previousStatus;

    if (status !== undefined) {
      applicant.status = status;
    }

    if (adminNotes !== undefined) {
      applicant.adminNotes = adminNotes;
    }

    await applicant.save();

    if (statusChanged) {
      await WaitlistHistory.create({
        applicantId: applicant.applicantId,
        previousStatus,
        newStatus: status,
        adminUid: req.user._id.toString(),
        adminEmail: req.user.email,
        reason: reason || ""
      });
    }

    await ActivityLog.create({
      adminUid: req.user._id.toString(),
      adminName: req.user.fullName || "",
      action: "waitlist_applicant_updated",
      entityType: "waitlist",
      entityId: applicant.applicantId,
      details: `Updated applicant ${applicant.fullName}. Status: ${previousStatus} -> ${applicant.status}`
    });

    let emailNotification = {
      sent: false,
      reason: "No acceptance or rejection status change."
    };

    console.log(
      `[WAITLIST] Applicant ${applicant.applicantId}: ${previousStatus} -> ${applicant.status}`
    );

    if (
      statusChanged &&
      ["Accepted", "Verified", "Rejected"].includes(status)
    ) {
      try {
        emailNotification = await sendStatusNotificationEmail(
          applicant,
          status
        );
      } catch (emailError) {
        console.error(
          "[WAITLIST EMAIL] Status email failed:",
          emailError.message
        );

        emailNotification = {
          sent: false,
          reason: emailError.message || "Status updated, but email delivery failed."
        };
      }
    } else {
      console.log(
        "[WAITLIST EMAIL] Not triggered. Status did not change to an email notification status."
      );
    }

    return res.json({
      success: true,
      data: applicant,
      emailNotification
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Bulk update applicant statuses
const bulkUpdateApplicants = async (req, res, next) => {
  try {
    const { applicantIds, status } = req.body;

    if (
      !Array.isArray(applicantIds) ||
      applicantIds.length === 0 ||
      applicantIds.length > 100 ||
      !status
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide 1-100 applicant IDs and a status."
      });
    }

    const applicants = await Waitlist.find({
      $or: [
        { applicantId: { $in: applicantIds } },
        {
          _id: {
            $in: applicantIds.filter((id) =>
              /^[0-9a-fA-F]{24}$/.test(id)
            )
          }
        }
      ]
    });

    let updatedCount = 0;
    const emailResults = [];

    for (const applicant of applicants) {
      const previousStatus = applicant.status;

      if (previousStatus === status) continue;

      applicant.status = status;
      await applicant.save();
      updatedCount++;

      await WaitlistHistory.create({
        applicantId: applicant.applicantId,
        previousStatus,
        newStatus: status,
        adminUid: req.user._id.toString(),
        adminEmail: req.user.email,
        reason: "Bulk status update"
      });

      if (["Accepted", "Verified", "Rejected"].includes(status)) {
        try {
          const result = await sendStatusNotificationEmail(
            applicant,
            status
          );

          emailResults.push({
            applicantId: applicant.applicantId,
            email: applicant.email,
            ...result
          });
        } catch (emailError) {
          console.error(
            "[WAITLIST EMAIL] Bulk email failed:",
            emailError.message
          );

          emailResults.push({
            applicantId: applicant.applicantId,
            email: applicant.email,
            sent: false,
            reason: emailError.message || "Status updated, but email delivery failed."
          });
        }
      }
    }

    await ActivityLog.create({
      adminUid: req.user._id.toString(),
      adminName: req.user.fullName || "",
      action: "waitlist_bulk_status_updated",
      entityType: "waitlist",
      details: `Bulk status update to ${status} for ${updatedCount} applicants.`
    });

    return res.json({
      success: true,
      updatedCount,
      emailResults
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Delete applicant
const deleteApplicant = async (req, res, next) => {
  try {
    const id = req.params.id;

    const applicant = await Waitlist.findOne({
      $or: [
        ...(/^[0-9a-fA-F]{24}$/.test(id) ? [{ _id: id }] : []),
        { applicantId: id }
      ]
    });

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found."
      });
    }

    await WaitlistHistory.deleteMany({
      applicantId: applicant.applicantId
    });

    await Waitlist.deleteOne({
      _id: applicant._id
    });

    await ActivityLog.create({
      adminUid: req.user._id.toString(),
      adminName: req.user.fullName || "",
      action: "waitlist_applicant_deleted",
      entityType: "waitlist",
      entityId: applicant.applicantId,
      details: `Deleted applicant ${applicant.fullName}.`
    });

    return res.json({
      success: true,
      message: "Applicant deleted successfully."
    });
  } catch (error) {
    next(error);
  }
};

// Authenticated applicant: Update email preferences
const updateEmailPreferences = async (req, res, next) => {
  try {
    const { applicantId } = req.params;
    const { roadmap, announcements } = req.body;

    const applicant = await Waitlist.findOne({
      applicantId,
      email: req.user.email
    });

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found."
      });
    }

    applicant.emailPreferences = {
      essential: true,
      roadmap: Boolean(roadmap),
      announcements: Boolean(announcements)
    };

    await applicant.save();

    return res.json({
      success: true,
      data: applicant.emailPreferences
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  joinWaitlist,
  getWaitlistStatus,
  lookupWaitlistApplicant,
  getAllApplicants,
  getApplicantHistory,
  updateApplicant,
  bulkUpdateApplicants,
  deleteApplicant,
  updateEmailPreferences
};

