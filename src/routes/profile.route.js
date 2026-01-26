/*
  Purpose:
  - Profile-related routes (view/edit/delete).
  - Protected for regular users (admins are blocked).
*/

import { Router } from "express";
import { profileController } from "../controllers/index.js";
import requireUser from "../middleware/requireUser.js";

const router = Router();

router.get(
	"/profile",
	requireUser({ disallowRoles: ["ADMIN"] }),
	profileController.index,
);

router.get(
	"/profile/edit",
	requireUser({ disallowRoles: ["ADMIN"] }),
	profileController.getEdit,
);
router.post(
	"/profile/edit",
	requireUser({ disallowRoles: ["ADMIN"] }),
	profileController.postEdit,
);

router.post(
	"/profile/delete",
	requireUser({ disallowRoles: ["ADMIN"] }),
	profileController.deleteAccount,
);

export default router;
