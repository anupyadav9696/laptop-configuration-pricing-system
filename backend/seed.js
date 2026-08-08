// there is no registration page in this project
// so we run this file once to create the first login user
// command: npm run seed

const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");

dotenv.config();

const seedUser = async () => {
  try {
    await connectDB();

    const existingUser = await User.findOne({ email: "admin@example.com" });

    if (existingUser) {
      console.log("Seed user already exists. Nothing to do.");
    } else {
      const hashedPassword = await bcrypt.hash("admin123", 10);

      await User.create({
        email: "admin@example.com",
        password: hashedPassword,
      });

      console.log("Seed user created!");
      console.log("Email: admin@example.com");
      console.log("Password: admin123");
    }

    mongoose.connection.close();
  } catch (error) {
    console.log("Error while seeding user:", error.message);
    mongoose.connection.close();
  }
};

seedUser();
