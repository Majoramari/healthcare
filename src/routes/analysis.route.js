/*
  Purpose:
  - Medical analysis feature routes (page + API endpoints).
  - Protected for regular users (admins are blocked).
*/

import { Router } from "express";
import { analysisController } from "../controllers/index.js";
import requireUser from "../middleware/requireUser.js";

const router = Router();

router.get(
	"/analysis",
	requireUser({ disallowRoles: ["ADMIN"] }),
	analysisController.index,
);

router.get(
	"/api/medical-tests",
	requireUser({ disallowRoles: ["ADMIN"] }),
	analysisController.searchTests,
);
router.post(
	"/api/medical-tests/check",
	requireUser({ disallowRoles: ["ADMIN"] }),
	analysisController.checkValue,
);
router.post(
	"/api/medical-test-records",
	requireUser({ disallowRoles: ["ADMIN"] }),
	analysisController.addRecord,
);
router.delete(
	"/api/medical-test-records/:id",
	requireUser({ disallowRoles: ["ADMIN"] }),
	analysisController.deleteRecord,
);

export default router;
