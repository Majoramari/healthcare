import { Router } from "express";
import authRoute from "./auth.route.js";
import caloriesRoute from "./calories.route.js";
import homeRoute from "./home.route.js";
import profileRoute from "./profile.route.js";
import uploadsRoute from "./uploads.route.js";

const router = Router();

router.use(authRoute);
router.use(caloriesRoute);
router.use(homeRoute);
router.use(profileRoute);
router.use(uploadsRoute);

export default router;
