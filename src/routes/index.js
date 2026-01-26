/*
  Purpose:
  - Central registry for all route modules.
  - Keeps `server.js` simple by exporting one router.
*/

import { Router } from "express";
import adminRoute from "./admin.route.js";
import analysisRoute from "./analysis.route.js";
import authRoute from "./auth.route.js";
import caloriesRoute from "./calories.route.js";
import homeRoute from "./home.route.js";
import profileRoute from "./profile.route.js";
import symptomsRoute from "./symptoms.route.js";

const router = Router();

/**
 * Route registration order.
 *
 * Note:
 * - Order matters when multiple routes could match the same path.
 */
router.use(authRoute);
router.use(analysisRoute);
router.use(adminRoute);
router.use(caloriesRoute);
router.use(homeRoute);
router.use(profileRoute);
router.use(symptomsRoute);

export default router;
