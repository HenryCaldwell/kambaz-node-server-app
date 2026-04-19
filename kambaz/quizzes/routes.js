import QuizAttemptsDao from "../quizAttempts/dao.js";
import QuizzesDao from "./dao.js";

export default function QuizRoutes(app) {
  const quizDao = QuizzesDao();
  const attemptDao = QuizAttemptsDao();

  // QUIZ ROUTES

  const findQuizzesForCourse = async (req, res) => {
    const { courseId } = req.params;
    const currentUser = req.session["currentUser"];
    const quizzes = await quizDao.findQuizzesForCourse(courseId);

    if (currentUser && currentUser.role === "STUDENT") {
      const publishedQuizzes = quizzes.filter((q) => q.published);

      const quizzesWithScores = await Promise.all(
        publishedQuizzes.map(async (quiz) => {
          const latestAttempt = await attemptDao.findLatestAttempt(
            currentUser._id,
            quiz._id,
          );
          const quizObj = quiz.toObject();
          quizObj.latestScore = latestAttempt ? latestAttempt.score : null;
          quizObj.attemptCount = await attemptDao.countAttempts(
            currentUser._id,
            quiz._id,
          );
          return quizObj;
        }),
      );

      res.json(quizzesWithScores);
      return;
    }

    res.json(quizzes);
  };

  const findQuizById = async (req, res) => {
    const { quizId } = req.params;
    const quiz = await quizDao.findQuizById(quizId);
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    res.json(quiz);
  };

  const createQuiz = async (req, res) => {
    const { courseId } = req.params;
    const quiz = { ...req.body, course: courseId };
    const newQuiz = await quizDao.createQuiz(quiz);
    res.json(newQuiz);
  };

  const updateQuiz = async (req, res) => {
    const { quizId } = req.params;
    const quizUpdates = req.body;
    await quizDao.updateQuiz(quizId, quizUpdates);
    const updatedQuiz = await quizDao.findQuizById(quizId);
    res.json(updatedQuiz);
  };

  const deleteQuiz = async (req, res) => {
    const { quizId } = req.params;
    const status = await quizDao.deleteQuiz(quizId);
    res.json(status);
  };

  const publishQuiz = async (req, res) => {
    const { quizId } = req.params;
    const { published } = req.body;
    await quizDao.publishQuiz(quizId, published);
    const updatedQuiz = await quizDao.findQuizById(quizId);
    res.json(updatedQuiz);
  };

  // QUESTION ROUTES

  const findQuestionsForQuiz = async (req, res) => {
    const { quizId } = req.params;
    const questions = await quizDao.findQuestionsForQuiz(quizId);
    res.json(questions);
  };

  const createQuestion = async (req, res) => {
    const { quizId } = req.params;
    const question = req.body;
    const newQuestion = await quizDao.createQuestion(quizId, question);
    res.json(newQuestion);
  };

  const updateQuestion = async (req, res) => {
    const { quizId, questionId } = req.params;
    const questionUpdates = req.body;
    const updatedQuestion = await quizDao.updateQuestion(
      quizId,
      questionId,
      questionUpdates,
    );
    res.json(updatedQuestion);
  };

  const deleteQuestion = async (req, res) => {
    const { quizId, questionId } = req.params;
    await quizDao.deleteQuestion(quizId, questionId);
    res.json({ status: "ok" });
  };

  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.post("/api/courses/:courseId/quizzes", createQuiz);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
  app.put("/api/quizzes/:quizId/publish", publishQuiz);

  app.get("/api/quizzes/:quizId/questions", findQuestionsForQuiz);
  app.post("/api/quizzes/:quizId/questions", createQuestion);
  app.put("/api/quizzes/:quizId/questions/:questionId", updateQuestion);
  app.delete("/api/quizzes/:quizId/questions/:questionId", deleteQuestion);
}
