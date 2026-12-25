
require("dotenv").config();

const mongoose = require("mongoose");
const readline = require("readline");
const User = require("../models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

const createSuperAdmin = async () => {
  try {
    const email = (await ask("Enter your registered email: "))
      .trim()
      .toLowerCase();

    if (!email || !email.includes("@")) {
      throw new Error("Please enter a valid email address.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("No account found with this email.");
    }

    if (!user.emailVerified) {
      throw new Error("Please verify this account's email first.");
    }

    const confirmation = (await ask(
      `Promote ${user.email} to super_admin? Type YES to confirm: `
    )).trim();

    if (confirmation !== "YES") {
      console.log("Operation cancelled.");
      return;
    }

    user.role = "super_admin";
    user.isActive = true;

    await user.save();

    console.log("Super admin account created successfully.");
  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await mongoose.disconnect().catch(() => {});
  }
};

createSuperAdmin();
