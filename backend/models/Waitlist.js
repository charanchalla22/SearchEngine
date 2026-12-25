const mongoose = require("mongoose");

const waitlistSchema = new mongoose.Schema(
  {
    applicantId: {
      type: String,
      unique: true,
      sparse: true
    },

    fullName: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true
    },

    organization: { type: String, default: "" },
    role: { type: String, default: "" },
    useCase: { type: String, default: "" },
    deploymentInterest: { type: String, default: "" },
    message: { type: String, default: "" },
    notes: { type: String, default: "" },

    consent: {
      type: Boolean,
      required: true,
      validate: {
        validator: value => value === true,
        message: "Consent is required"
      }
    },

    referenceId: {
      type: String,
      unique: true,
      required: true
    },

    emailVerified: { type: Boolean, default: false },

    status: {
      type: String,
      enum: [
        "Pending",
        "Under Review",
        "Info Requested",
        "Verified",
        "Rejected",
        "waiting",
        "under_review",
        "invited",
        "approved",
        "rejected"
      ],
      default: "Pending"
    },

    adminNotes: { type: String, default: "" },
    registrationSource: { type: String, default: "landing-waitlist" },

    emailPreferences: {
      essential: { type: Boolean, default: true },
      roadmap: { type: Boolean, default: true },
      announcements: { type: Boolean, default: true }
    },

    invitationSentAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Waitlist", waitlistSchema);