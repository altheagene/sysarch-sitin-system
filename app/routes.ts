import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route('/login', 'routes/login.tsx'),
    route('/register', 'routes/register.tsx'),
    route("/user", "routes/userHome.tsx"),
    route('/myprofile', 'routes/myProfile.tsx'),
    route('/editprofile', 'routes/editProfile.tsx'),
    route('/resetpassword', 'routes/resetPassword.tsx'),
    route('/admin', 'routes/adminHome.tsx'),
    route('/sitin', 'routes/currentSitIn.tsx'),
    route('/students', 'routes/allStudents.tsx')
] satisfies RouteConfig;
