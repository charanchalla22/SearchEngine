const crypto = require("crypto");
const Session = require("../models/Session");

const COOKIE_NAME = "session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: SESSION_DURATION,
  path: "/"
};

const createSession = async (userId, res) => {
  const token = crypto.randomBytes(32).toString("hex");

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  await Session.create({
    userId,
    tokenHash,
    expiresAt
  });

  res.cookie(COOKIE_NAME, token, cookieOptions);
};

const deleteSession = async (token, res) => {
  if (token) {
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    await Session.deleteOne({ tokenHash });
  }

  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  });
};

module.exports = {
  createSession,
  deleteSession
};