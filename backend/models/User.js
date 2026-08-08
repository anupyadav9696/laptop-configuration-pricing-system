// simple user model for login
// no registration route, user is added using seed.js

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true, // hashed password will be stored here
  },
});

module.exports = mongoose.model("User", userSchema);
