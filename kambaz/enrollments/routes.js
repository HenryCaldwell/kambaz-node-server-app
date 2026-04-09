import CoursesDao from "../courses/dao.js";
import EnrollmentsDao from "./dao.js";

export default function EnrollmentRoutes(app, db) {
  const dao = EnrollmentsDao(db);
  const coursesDao = CoursesDao(db);

  const enrollUserInCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const { courseId } = req.params;
    const status = await dao.enrollUserInCourse(currentUser._id, courseId);
    res.json(status);
  };

  const unenrollUserFromCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const { courseId } = req.params;
    const status = await dao.unenrollUserFromCourse(currentUser._id, courseId);
    res.json(status);
  };

  const findAllCourses = async (req, res) => {
    const courses = await coursesDao.findAllCourses();
    res.json(courses);
  };

  app.post("/api/users/current/courses/:courseId/enroll", enrollUserInCourse);
  app.delete(
    "/api/users/current/courses/:courseId/enroll",
    unenrollUserFromCourse,
  );
  app.get("/api/courses/all", findAllCourses);
}
