import { Router } from "express";
import { caloriesController } from "../controllers/index.js";
import requireUser from "../middleware/requireUser.js";

const router = Router();

router.get("/calories", requireUser, caloriesController.getPage);

export default router;
