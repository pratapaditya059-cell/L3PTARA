const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  completed: [String],
  displayName: String,
  avatar: Number,
  photo: String,
  solvedAt: { type: Map, of: Date },
  equipped: String,
  lastRealm: String,

  username: {
    type: String,
    required: true,
    unique: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
  },

  password: {
    type: String,
    required: true,
  },
});

const User = mongoose.model("User", userSchema);

module.exports = User;
