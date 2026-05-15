import { type RouteConfig, index, route } from "@react-router/dev/routes";
import { adminLoader } from "./loaders/adminLoader"
import {studentLoader } from './loaders/studentLoader'


export default [
    index("routes/home.tsx"),
    route('/login', 'routes/login.tsx'),
    route('/register', 'routes/register.tsx'),
    route("/user", "routes/userHome.tsx"),
    route('/myprofile', 'routes/myProfile.tsx'),
    route('/editprofile', 'routes/editProfile.tsx'),
    route('/resetpassword', 'routes/resetPassword.tsx'),
    route('/admin', 'routes/adminroutes/adminHome.tsx'),
    route('/sitin', 'routes/adminroutes/currentSitin.tsx'),
    route('/announcements', 'routes/announcements.tsx'),
    route('/mysessions', 'routes/mySessions.tsx'),
    route('/students', 'routes/adminroutes/allStudents.tsx'),
    route('/sitinrecords', 'routes/adminroutes/sitinRecords.tsx'),
    route('/reservations', 'routes/adminroutes/reservations.tsx'),
    route('/sitinreports', 'routes/adminroutes/sitinReports.tsx'),
    route('/feedbackreports', 'routes/adminroutes/feedbackReports.tsx'),
    route('/myreservations', 'routes/myReservations.tsx'),
    route('/laboratories', 'routes/laboratories.tsx'),
    route('/labmanagement', 'routes/adminroutes/labManagement.tsx')
] satisfies RouteConfig;
