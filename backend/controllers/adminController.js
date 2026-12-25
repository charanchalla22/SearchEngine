const bcrypt = require("bcrypt");
const User = require("../models/User");
const PlatformSettings = require("../models/PlatformSettings");
const { createSession } = require("../services/sessionService");

// Admin login
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_INPUT", message: "Email and password are required." }
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user || !["operator", "super_admin"].includes(user.role)) {
      return res.status(401).json({
        success: false,
        error: { code: "INVALID_CREDENTIALS", message: "Invalid admin credentials." }
      });
    }

    if (!user.isActive || !user.emailVerified) {
      return res.status(403).json({
        success: false,
        error: { code: "ADMIN_ACCESS_DENIED", message: "Admin access is unavailable." }
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        error: { code: "INVALID_CREDENTIALS", message: "Invalid admin credentials." }
      });
    }

    await createSession(user._id, res);

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get logged-in admin profile
const getAdminMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        email: req.user.email,
        role: req.user.role,
        isActive: req.user.isActive,
        emailVerified: req.user.emailVerified,
        createdAt: req.user.createdAt
      }
    }
  });
};

// Update logged-in admin profile
const updateAdminProfile = async (req, res, next) => {
  try {
    const { name, notifyOnSpike } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          error: { code: "INVALID_NAME", message: "A valid name is required." }
        });
      }

      req.user.fullName = name.trim();
      await req.user.save();
    }

    if (notifyOnSpike !== undefined) {
      if (typeof notifyOnSpike !== "boolean") {
        return res.status(400).json({
          success: false,
          error: { code: "INVALID_SETTING", message: "notifyOnSpike must be true or false." }
        });
      }

      await PlatformSettings.findOneAndUpdate(
        { key: "platform" },
        { $set: { notifyOnSpike } },
        { new: true, upsert: true, runValidators: true }
      );
    }

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          fullName: req.user.fullName,
          email: req.user.email,
          role: req.user.role
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  adminLogin,
  getAdminMe,
  updateAdminProfile
};
