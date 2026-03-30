import CoursesDao from "../courses/dao.js";
import EnrollmentsDao from "./dao.js";

export default function EnrollmentRoutes(app, db) {
  const dao = EnrollmentsDao(db);
  const coursesDao = CoursesDao(db);

  const enrollUserInCourse = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const { courseId } = req.params;
    dao.enrollUserInCourse(currentUser._id, courseId);
    res.sendStatus(200);
  };

  const unenrollUserFromCourse = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const { courseId } = req.params;
    dao.unenrollUserFromCourse(currentUser._id, courseId);
    res.sendStatus(200);
  };

  const findAllCourses = (req, res) => {
    const courses = coursesDao.findAllCourses();
    res.json(courses);
  };

  app.post("/api/users/current/courses/:courseId/enroll", enrollUserInCourse);
  app.delete(
    "/api/users/current/courses/:courseId/enroll",
    unenrollUserFromCourse,
  );
  app.get("/api/courses/all", findAllCourses);
}
