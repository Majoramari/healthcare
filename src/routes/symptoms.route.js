/*
  Purpose:
  - Symptoms feature routes (page + API endpoints).
  - Protected for regular users (admins are blocked).
*/

import { Router } from "express";
import { symptomsController } from "../controllers/index.js";
import requireUser from "../middleware/requireUser.js";

const router = Router();

router.get(
	"/symptoms",
	requireUser({ disallowRoles: ["ADMIN"] }),
	symptomsController.index,
);

router.get(
	"/api/symptoms",
	requireUser({ disallowRoles: ["ADMIN"] }),
	symptomsController.searchSymptoms,
);
router.post(
	"/api/disease-suggestions",
	requireUser({ disallowRoles: ["ADMIN"] }),
	symptomsController.suggestDiseases,
);
router.post(
	"/api/disease-records",
	requireUser({ disallowRoles: ["ADMIN"] }),
	symptomsController.addDiseaseRecord,
);
router.delete(
	"/api/disease-records/:id",
	requireUser({ disallowRoles: ["ADMIN"] }),
	symptomsController.deleteDiseaseRecord,
);

export default router;
