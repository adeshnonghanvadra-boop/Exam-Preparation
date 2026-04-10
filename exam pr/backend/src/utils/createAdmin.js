require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const ADMIN_EMAIL = "admin@smartprep.com";
const ADMIN_PASSWORD = "Admin@1234";
const ADMIN_NAME = "Admin";

async function createAdmin() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  const existing = await User.findOne({ email: ADMIN_EMAIL });

  if (existing) {
    if (existing.role !== "admin") {
      existing.role = "admin";
      await existing.save();
      console.log("Existing user promoted to admin:", ADMIN_EMAIL);
    } else {
      console.log("Admin already exists:", ADMIN_EMAIL);
    }
  } else {
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: "admin"
    });
    console.log("Admin created:", ADMIN_EMAIL, "/ password:", ADMIN_PASSWORD);
  }

  await mongoose.disconnect();
  console.log("Done.");
}

createAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
