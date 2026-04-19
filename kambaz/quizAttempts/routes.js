import QuizzesDao from "../quizzes/dao.js";
import QuizAttemptsDao from "./dao.js";

export default function QuizAttemptRoutes(app) {
  const attemptDao = QuizAttemptsDao();
  const quizDao = QuizzesDao();

  const submitAttempt = async (req, res) => {
    const { quizId } = req.params;
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.status(401).json({ message: "Not logged in" });
      return;
    }

    const quiz = await quizDao.findQuizById(quizId);
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }

    const attemptCount = await attemptDao.countAttempts(
      currentUser._id,
      quizId,
    );

    if (!quiz.multipleAttempts && attemptCount >= 1) {
      res.status(403).json({ message: "No attempts remaining" });
      return;
    }

    if (quiz.multipleAttempts && attemptCount >= quiz.howManyAttempts) {
      res.status(403).json({ message: "No attempts remaining" });
      return;
    }

    const { answers } = req.body;
    const gradedAnswers = answers.map((studentAnswer) => {
      const question = quiz.questions.find(
        (q) => q._id === studentAnswer.questionId,
      );
      if (!question) {
        return {
          ...studentAnswer,
          isCorrect: false,
          points: 0,
        };
      }

      let isCorrect = false;

      switch (question.type) {
        case "MULTIPLE_CHOICE":
          const selectedChoice = question.choices.find(
            (c) => c._id === studentAnswer.answer,
          );
          isCorrect = selectedChoice ? selectedChoice.isCorrect : false;
          break;

        case "TRUE_FALSE":
          isCorrect =
            String(question.correctAnswer) ===
            String(studentAnswer.answer).toLowerCase();
          break;

        case "FILL_IN_BLANK":
          isCorrect = question.blankAnswers.some(
            (acceptable) =>
              acceptable.toLowerCase().trim() ===
              String(studentAnswer.answer).toLowerCase().trim(),
          );
          break;
      }

      return {
        _id: studentAnswer.questionId + "-" + Date.now(),
        questionId: studentAnswer.questionId,
        answer: studentAnswer.answer,
        isCorrect,
        points: isCorrect ? question.points : 0,
      };
    });

    const score = gradedAnswers.reduce((sum, a) => sum + a.points, 0);

    const attempt = await attemptDao.createAttempt({
      quiz: quizId,
      user: currentUser._id,
      answers: gradedAnswers,
      score,
      attemptNumber: attemptCount + 1,
    });

    res.json(attempt);
  };

  const getLatestAttempt = async (req, res) => {
    const { quizId } = req.params;
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.status(401).json({ message: "Not logged in" });
      return;
    }

    const latestAttempt = await attemptDao.findLatestAttempt(
      currentUser._id,
      quizId,
    );
    res.json(latestAttempt);
  };

  const getAttemptsForUser = async (req, res) => {
    const { quizId } = req.params;
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.status(401).json({ message: "Not logged in" });
      return;
    }

    const attempts = await attemptDao.findAttemptsForUser(
      currentUser._id,
      quizId,
    );
    res.json(attempts);
  };

  const getAttemptCount = async (req, res) => {
    const { quizId } = req.params;
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.status(401).json({ message: "Not logged in" });
      return;
    }

    const count = await attemptDao.countAttempts(currentUser._id, quizId);
    res.json({ count });
  };

  app.post("/api/quizzes/:quizId/attempts", submitAttempt);
  app.get("/api/quizzes/:quizId/attempts/latest", getLatestAttempt);
  app.get("/api/quizzes/:quizId/attempts", getAttemptsForUser);
  app.get("/api/quizzes/:quizId/attempts/count", getAttemptCount);
}
