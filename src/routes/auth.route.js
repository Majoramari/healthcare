import { Router } from "express";
import { authController } from "../controllers/index.js";

const router = Router();

router.get("/auth/check-email", authController.checkEmail);

router.get("/signup", authController.getSignup);
router.post("/signup", authController.postSignup);

router.get("/login", authController.getLogin);
router.post("/login", authController.postLogin);

router.post("/logout", authController.postLogout);

export default router;
