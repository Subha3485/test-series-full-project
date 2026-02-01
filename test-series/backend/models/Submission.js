
const mongoose = require("mongoose");
module.exports = mongoose.model("Submission", new mongoose.Schema({
  testId: mongoose.Schema.Types.ObjectId,
  answers: Object,
  score: Number
}));
