import { type RouteConfig, index, route } from "@react-router/dev/routes";
import { adminLoader } from "./loaders/adminLoader";
import { studentLoader } from "./loaders/studentLoader";

export default [
  // =========================
  //  PUBLIC / AUTH ROUTES
  // =========================
  index("routes/home.tsx"),
  route("/login", "routes/login.tsx"),
  route("/register", "routes/register.tsx"),

  // =========================
  // USER ROUTES
  // =========================
route("/resetpassword", "routes/userRoutes/resetPassword.tsx"),
  route("/user", "routes/userRoutes/userHome.tsx"),
  route("/myprofile", "routes/userRoutes/myProfile.tsx"),
  route("/editprofile", "routes/userRoutes/editProfile.tsx"),
  route("/mysessions", "routes/userRoutes/mySessions.tsx"),
  route("/myreservations", "routes/userRoutes/myReservations.tsx"),
  route("/laboratories", "routes/userRoutes/laboratories.tsx"),
  route("/announcements", "routes/userRoutes/announcements.tsx"),

  // =========================
  // ADMIN ROUTES
  // =========================
  route("/admin", "routes/adminroutes/adminHome.tsx"),
  route("/students", "routes/adminroutes/allStudents.tsx"),
  route("/sitin", "routes/adminroutes/currentSitin.tsx"),
  route("/sitinrecords", "routes/adminroutes/sitinRecords.tsx"),
  route("/reservations", "routes/adminroutes/reservations.tsx"),
  route("/sitinreports", "routes/adminroutes/sitinReports.tsx"),
  route("/feedbackreports", "routes/adminroutes/feedbackReports.tsx"),
  route("/labmanagement", "routes/adminroutes/labManagement.tsx"),
  route("/testimonials", "routes/adminroutes/testimonials.tsx"),
  route("/admin-announcements", "routes/adminroutes/announcements.tsx")

] satisfies RouteConfig;