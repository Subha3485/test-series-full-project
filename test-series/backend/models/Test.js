
const mongoose = require("mongoose");
module.exports = mongoose.model("Test", new mongoose.Schema({
  title: String,
  duration: Number,
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }]
}));
