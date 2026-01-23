import { Router } from "express";
import { homeController } from "../controllers/index.js";

const router = Router();

router.get("/", homeController.index);
router.get("/terms", homeController.terms);
router.get("/privacy", homeController.privacy);

export default router;
