import { v4 as uuidv4 } from "uuid";
import model from "./model.js";

export default function QuizzesDao() {
  // QUIZ CRUD

  const findQuizzesForCourse = (courseId) => {
    return model.find({ course: courseId });
  };

  const findQuizById = (quizId) => {
    return model.findById(quizId);
  };

  const createQuiz = (quiz) => {
    const newQuiz = { ...quiz, _id: uuidv4(), questions: [] };
    return model.create(newQuiz);
  };

  const updateQuiz = (quizId, quizUpdates) => {
    const { questions, points, ...updatesWithoutQuestionsAndPoints } =
      quizUpdates;
    return model.updateOne(
      { _id: quizId },
      { $set: updatesWithoutQuestionsAndPoints },
    );
  };

  const deleteQuiz = (quizId) => {
    return model.deleteOne({ _id: quizId });
  };

  const publishQuiz = (quizId, published) => {
    return model.updateOne({ _id: quizId }, { $set: { published } });
  };

  // QUESTION CRUD

  const findQuestionsForQuiz = async (quizId) => {
    const quiz = await model.findById(quizId);
    return quiz ? quiz.questions : [];
  };

  const createQuestion = async (quizId, question) => {
    const newQuestion = { ...question, _id: uuidv4() };
    if (newQuestion.choices) {
      newQuestion.choices = newQuestion.choices.map((c) => ({
        ...c,
        _id: c._id || uuidv4(),
      }));
    }
    await model.updateOne(
      { _id: quizId },
      { $push: { questions: newQuestion } },
    );

    await recalculatePoints(quizId);
    return newQuestion;
  };

  const updateQuestion = async (quizId, questionId, questionUpdates) => {
    const quiz = await model.findById(quizId);
    const question = quiz.questions.id(questionId);
    Object.assign(question, questionUpdates);
    await quiz.save();

    await recalculatePoints(quizId);
    return question;
  };

  const deleteQuestion = async (quizId, questionId) => {
    await model.updateOne(
      { _id: quizId },
      { $pull: { questions: { _id: questionId } } },
    );

    await recalculatePoints(quizId);
  };

  // HELPERS

  const recalculatePoints = async (quizId) => {
    const quiz = await model.findById(quizId);
    const totalPoints = quiz.questions.reduce(
      (sum, q) => sum + (q.points || 0),
      0,
    );
    await model.updateOne({ _id: quizId }, { $set: { points: totalPoints } });
  };

  return {
    findQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    publishQuiz,
    findQuestionsForQuiz,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    recalculatePoints,
  };
}
