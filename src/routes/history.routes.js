import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { getUserHistory } from "../Controllers/history.controllers.js";

const router = Router();

router.use(verifyJWT);

router.route("/").get(getUserHistory);

export { router };
