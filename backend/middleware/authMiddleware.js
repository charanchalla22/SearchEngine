const crypto = require("crypto");
const Session = require("../models/Session");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies.session;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHENTICATED",
          message: "Please log in to continue."
        }
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const session = await Session.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() }
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHENTICATED",
          message: "Your session has expired. Please log in again."
        }
      });
    }

    const user = await User.findById(session.userId).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHENTICATED",
          message: "User account not found."
        }
      });
    }

    req.user = user;
    req.session = session;

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddleware;