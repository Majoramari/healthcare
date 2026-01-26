/*
  Purpose:
  - Calories feature routes (page + API endpoints).
  - Protected for regular users (admins are blocked).
*/

import { Router } from "express";
import { caloriesController } from "../controllers/index.js";
import requireUser from "../middleware/requireUser.js";

const router = Router();

router.get(
	"/calories",
	requireUser({ disallowRoles: ["ADMIN"] }),
	caloriesController.index,
);

router.get(
	"/api/foods",
	requireUser({ disallowRoles: ["ADMIN"] }),
	caloriesController.searchFoods,
);
router.post(
	"/calories/log",
	requireUser({ disallowRoles: ["ADMIN"] }),
	caloriesController.addToLog,
);

router.delete(
	"/api/calorie-logs/:id",
	requireUser({ disallowRoles: ["ADMIN"] }),
	caloriesController.deleteLog,
);

export default router;
