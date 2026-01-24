import { Router } from "express";
import multer from "multer";
import { uploadsController } from "../controllers/index.js";
import requireUser from "../middleware/requireUser.js";

const router = Router();

const upload = multer({
	storage: multer.memoryStorage(),
	limits: {
		fileSize: 5 * 1024 * 1024,
	},
});

router.post(
	"/uploads/image",
	requireUser,
	upload.single("image"),
	uploadsController.uploadImage,
);

router.post(
	"/uploads/images",
	requireUser,
	upload.single("image"),
	uploadsController.uploadImage,
);

export default router;
