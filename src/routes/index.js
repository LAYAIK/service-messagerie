// import AuthApiRoute from "./AuthRoute.js";
import messagerieRoutes from "./messagerieRoute.js";
import notificationRoutes from "./notificationRoute.js";
import messageNotificationRoutes from "./messageNotificationRoute.js";

const ApiRoutes = (app) => {
    // app.use(AuthApiRoute); // Route pour l'authentification

    //app.use(messagerieRoutes);
    //app.use(notificationRoutes);
    app.use(messageNotificationRoutes);
};
export default ApiRoutes