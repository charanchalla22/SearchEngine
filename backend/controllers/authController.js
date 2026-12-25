
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const User = require("../models/User");
const { generateOTP, hashOTP, verifyOTP } = require("../services/otpService");
const {
  sendOTPEmail,
  sendPasswordResetEmail
} = require("../services/emailService");
const {
  createSession,
  deleteSession
} = require("../services/sessionService");

const OTP_DURATION = 5 * 60 * 1000;
const RESEND_COOLDOWN = 30 * 1000;

const sendError = (res, status, code, message) => {
  return res.status(status).json({
    success: false,
    error: { code, message }
  });
};

const maskEmail = (email) => {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}***@${domain}`;
};

// 1. SIGNUP
const signup = async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;

    if (!fullName || !email || !password || !confirmPassword) {
      return sendError(res, 400, "VALIDATION_ERROR", "All fields are required.");
    }

    if (password !== confirmPassword || password.length < 8) {
      return sendError(res, 400, "VALIDATION_ERROR", "Passwords must match and contain at least 8 characters.");
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return sendError(res, 409, "CONFLICT", "An account with this email already exists.");
    }

    const otp = generateOTP();

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      otpHash: await hashOTP(otp),
      otpExpiresAt: new Date(Date.now() + OTP_DURATION),
      otpLastSentAt: new Date()
    });

    try {
      await sendOTPEmail(user.email, otp);
    } catch (emailError) {
      await User.deleteOne({ _id: user._id });
      throw emailError;
    }

    return res.status(201).json({
      email: user.email,
      maskedEmail: maskEmail(user.email),
      otpLength: 6,
      expiresInSeconds: 300,
      resendCooldownSeconds: 30,
      verificationRequired: true
    });
  } catch (error) {
    next(error);
  }
};

// 2. VERIFY OTP
const verifyEmailOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp || !/^\d{6}$/.test(otp)) {
      return sendError(res, 400, "VALIDATION_ERROR", "Enter a valid 6-digit OTP.");
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user || !user.otpHash) {
      return sendError(res, 400, "INVALID_OTP", "Invalid verification code.");
    }

    if (!user.otpExpiresAt || user.otpExpiresAt <= new Date()) {
      return sendError(res, 400, "OTP_EXPIRED", "Verification code has expired.");
    }

    if (!(await verifyOTP(otp, user.otpHash))) {
      return sendError(res, 400, "INVALID_OTP", "Invalid verification code.");
    }

    user.emailVerified = true;
    user.otpHash = null;
    user.otpExpiresAt = null;
    user.otpLastSentAt = null;
    await user.save();

    await createSession(user._id, res);

    return res.json({
      verified: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        emailVerified: true,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// 3. RESEND OTP
const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendError(res, 400, "VALIDATION_ERROR", "Email is required.");
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user || user.emailVerified) {
      return res.json({
        maskedEmail: maskEmail(email.trim().toLowerCase()),
        expiresInSeconds: 300,
        resendCooldownSeconds: 30
      });
    }

    if (user.otpLastSentAt &&
        Date.now() - user.otpLastSentAt.getTime() < RESEND_COOLDOWN) {
      return sendError(res, 429, "RATE_LIMITED", "Please wait before requesting another code.");
    }

    const otp = generateOTP();
    user.otpHash = await hashOTP(otp);
    user.otpExpiresAt = new Date(Date.now() + OTP_DURATION);
    user.otpLastSentAt = new Date();
    await user.save();

    await sendOTPEmail(user.email, otp);

    return res.json({
      maskedEmail: maskEmail(user.email),
      expiresInSeconds: 300,
      resendCooldownSeconds: 30
    });
  } catch (error) {
    next(error);
  }
};

// 4. LOGIN
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, "VALIDATION_ERROR", "Email and password are required.");
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return sendError(res, 401, "UNAUTHENTICATED", "Invalid email or password.");
    }

    if (!user.emailVerified) {
      return sendError(res, 403, "FORBIDDEN", "Please verify your email before logging in.");
    }

    await createSession(user._id, res);

    return res.json({
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// 5. FORGOT PASSWORD
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendError(res, 400, "VALIDATION_ERROR", "Email is required.");
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (user && user.emailVerified) {
      const token = crypto.randomBytes(32).toString("hex");
      user.resetTokenHash = crypto.createHash("sha256").update(token).digest("hex");
      user.resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
      await sendPasswordResetEmail(user.email, resetUrl);
    }

    return res.json({
      message: "If an account exists for that email address, we have sent password reset instructions."
    });
  } catch (error) {
    next(error);
  }
};

// 6. RESET PASSWORD
const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (!token || !newPassword || !confirmPassword ||
        newPassword.length < 8 || newPassword !== confirmPassword) {
      return sendError(res, 400, "VALIDATION_ERROR", "Provide a valid token and matching passwords of at least 8 characters.");
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: { $gt: new Date() }
    });

    if (!user) {
      return sendError(res, 400, "TOKEN_INVALID", "The password reset link is invalid or expired.");
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetTokenHash = null;
    user.resetTokenExpiresAt = null;
    await user.save();

    return res.json({ message: "Your password has been updated." });
  } catch (error) {
    next(error);
  }
};

// 7. LOGOUT
const logout = async (req, res, next) => {
  try {
    await deleteSession(req.cookies.session, res);
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

// 8. CURRENT USER
const getMe = async (req, res) => {
  return res.json({
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      emailVerified: req.user.emailVerified,
      createdAt: req.user.createdAt
    }
  });
};

module.exports = {
  signup,
  verifyEmailOTP,
  resendOTP,
  login,
  forgotPassword,
  resetPassword,
  logout,
  getMe
};
