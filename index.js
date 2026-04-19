import cors from "cors";
import "dotenv/config";
import express from "express";
import session from "express-session";
import mongoose from "mongoose";
import Hello from "./Hello.js";
import AssignmentRoutes from "./kambaz/assignments/routes.js";
import CourseRoutes from "./kambaz/courses/routes.js";
import db from "./kambaz/database/index.js";
import EnrollmentRoutes from "./kambaz/enrollments/routes.js";
import ModuleRoutes from "./kambaz/modules/routes.js";
import QuizAttemptRoutes from "./kambaz/quizAttempts/routes.js";
import QuizRoutes from "./kambaz/quizzes/routes.js";
import UserRoutes from "./kambaz/users/routes.js";
import Lab5 from "./Lab5/index.js";
import PathParameters from "./Lab5/PathParameters.js";
import QueryParameters from "./Lab5/QueryParameters.js";
import WorkingWithArrays from "./Lab5/WorkingWithArrays.js";
import WorkingWithObjects from "./Lab5/WorkingWithObjects.js";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
mongoose.connect(CONNECTION_STRING);
const app = express();
app.use(
  cors({
    credentials: true,
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  }),
);
const sessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
    domain: process.env.SERVER_URL,
  };
}
app.use(session(sessionOptions));
app.use(express.json());
UserRoutes(app, db);
CourseRoutes(app, db);
ModuleRoutes(app, db);
AssignmentRoutes(app, db);
EnrollmentRoutes(app, db);
QuizRoutes(app);
QuizAttemptRoutes(app);
Lab5(app);
Hello(app);
PathParameters(app);
QueryParameters(app);
WorkingWithObjects(app);
WorkingWithArrays(app);
app.listen(process.env.PORT || 4000);
