
const express = require("express");
const Test = require("../models/Test");
const Question = require("../models/Question");
const router = express.Router();

router.post("/create-test", async (req,res)=>{
  const test = await Test.create(req.body);
  res.json(test);
});

router.post("/add-question/:testId", async (req,res)=>{
  const q = await Question.create(req.body);
  const test = await Test.findById(req.params.testId);
  test.questions.push(q._id);
  await test.save();
  res.json(q);
});

module.exports = router;
