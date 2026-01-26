/*
  Purpose:
  - Authentication routes (signup, login, logout) plus small API helpers.
*/

import { Router } from "express";
import { authController } from "../controllers/index.js";

const router = Router();

router.get("/auth/check-email", authController.checkEmail);

router.get("/signup", authController.signupPage);
router.post("/signup", authController.postSignup);

router.get("/login", authController.loginPage);
router.post("/login", authController.postLogin);

router.post("/logout", authController.postLogout);

export default router;
