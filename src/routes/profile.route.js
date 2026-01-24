import { Router } from "express";
import { profileController } from "../controllers/index.js";
import requireUser from "../middleware/requireUser.js";

const router = Router();

router.get("/profile", requireUser, profileController.index);

router.get("/profile/edit", requireUser, profileController.getEdit);
router.post("/profile/edit", requireUser, profileController.postEdit);

router.post("/profile/delete", requireUser, profileController.deleteAccount);

export default router;
