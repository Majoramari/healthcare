/*
  Purpose:
  - Admin-only routes for managing blog posts and users.
  - Uses `requireUser()` + `requireAdmin` for access control.
  - Supports optional post image upload via Multer (in-memory).
*/

import { Router } from "express";
import multer from "multer";
import { adminController } from "../controllers/index.js";
import requireAdmin from "../middleware/requireAdmin.js";
import requireUser from "../middleware/requireUser.js";

const router = Router();

/**
 * Multer configuration for admin image uploads.
 *
 * Uses memory storage because uploads are forwarded to Cloudinary.
 */
const upload = multer({
	storage: multer.memoryStorage(),
	limits: {
		fileSize: 5 * 1024 * 1024,
	},
});

router.get("/admin", requireUser(), requireAdmin, adminController.index);

router.get(
	"/admin/posts",
	requireUser(),
	requireAdmin,
	adminController.postsPage,
);
router.post(
	"/admin/posts",
	requireUser(),
	requireAdmin,
	upload.single("image"),
	adminController.createPost,
);
router.post(
	"/admin/posts/:id/delete",
	requireUser(),
	requireAdmin,
	adminController.deletePost,
);

router.get(
	"/admin/users",
	requireUser(),
	requireAdmin,
	adminController.usersPage,
);
router.post(
	"/admin/users/:id/status",
	requireUser(),
	requireAdmin,
	adminController.setUserActive,
);

export default router;
