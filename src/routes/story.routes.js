import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  createStory,
  downloadStoryPdf,
} from "../Controllers/story.controllers.js";

const router = Router();

router.use(verifyJWT);

router.route("/").post(createStory);
router.route("/download-pdf").post(downloadStoryPdf);

export { router };
