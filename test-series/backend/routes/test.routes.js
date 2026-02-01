
const express = require("express");
const Test = require("../models/Test");
const Submission = require("../models/Submission");
const router = express.Router();

router.get("/:id", async (req,res)=>{
  const test = await Test.findById(req.params.id).populate("questions");
  res.json(test);
});

router.post("/submit", async (req,res)=>{
  const { testId, answers } = req.body;
  const test = await Test.findById(testId).populate("questions");
  let score = 0;

  test.questions.forEach((q,i)=>{
    if(answers[i] === undefined) return;
    if(answers[i] === q.correctAnswer) score += q.marks;
    else score -= q.negativeMarks;
  });

  const submission = await Submission.create({ testId, answers, score });
  res.json(submission);
});

router.get("/solution/:id", async (req,res)=>{
  const submission = await Submission.findById(req.params.id);
  const test = await Test.findById(submission.testId).populate("questions");
  res.json({ submission, questions: test.questions });
});

module.exports = router;
