import { v4 as uuidv4 } from "uuid";
import model from "./model.js";

export default function QuizAttemptsDao() {
  const findAttemptsForQuiz = (quizId) => {
    return model.find({ quiz: quizId });
  };

  const findAttemptsForUser = (userId, quizId) => {
    return model.find({ user: userId, quiz: quizId }).sort({ submittedAt: -1 });
  };

  const findLatestAttempt = (userId, quizId) => {
    return model
      .findOne({ user: userId, quiz: quizId })
      .sort({ submittedAt: -1 });
  };

  const countAttempts = (userId, quizId) => {
    return model.countDocuments({ user: userId, quiz: quizId });
  };

  const createAttempt = (attempt) => {
    const newAttempt = {
      ...attempt,
      _id: uuidv4(),
      submittedAt: new Date(),
    };
    return model.create(newAttempt);
  };

  return {
    findAttemptsForQuiz,
    findAttemptsForUser,
    findLatestAttempt,
    countAttempts,
    createAttempt,
  };
}
