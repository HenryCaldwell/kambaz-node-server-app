import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  _id: String,
  questionId: String,
  answer: String,
  isCorrect: Boolean,
  points: { type: Number, default: 0 },
});

const quizAttemptSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: { type: String, ref: "QuizModel" },
    user: { type: String, ref: "UserModel" },
    answers: [answerSchema],
    score: { type: Number, default: 0 },
    attemptNumber: { type: Number, default: 1 },
    submittedAt: { type: Date, default: Date.now },
  },
  { collection: "quizAttempts" },
);

export default quizAttemptSchema;
