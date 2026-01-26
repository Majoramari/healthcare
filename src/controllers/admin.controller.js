/*
  Purpose:
  - Admin-only controller for managing blog posts and user accounts.
  - Supports optional image uploads via Cloudinary.
*/

import {
	isCloudinaryConfigured,
	uploadBufferToCloudinary as uploadBufferToCloudinaryClient,
} from "../lib/cloudinary.js";
import prisma from "../lib/prisma.js";
import {
	deleteBlogPostWithImage,
	getBodyString,
	getFlashFromQuery,
	getParamString,
} from "../utils/index.js";

/**
 * Uploads a file buffer to Cloudinary using the upload stream API.
 */
function uploadBufferToCloudinary(buffer, options) {
	return uploadBufferToCloudinaryClient(buffer, options);
}

const adminController = {
	/**
	 * Admin landing page.
	 */
	index(_req, res) {
		return res.redirect("/admin/posts");
	},

	/**
	 * Renders the admin posts page.
	 */
	async postsPage(req, res) {
		const posts = await prisma.blogPost.findMany({
			orderBy: { createdAt: "desc" },
		});

		const { error, notice } = getFlashFromQuery(req);

		return res.render("pages/admin/posts", {
			profile: req.user,
			posts,
			error,
			notice,
		});
	},

	/**
	 * Creates a blog post.
	 *
	 * Accepts either:
	 * - an image URL (`imageUrl` / `imageId`), or
	 * - an uploaded file (`req.file`) when Cloudinary is configured.
	 */
	async createPost(req, res) {
		const title = getBodyString(req, "title", { trim: true });
		if (!title) {
			return res.redirect("/admin/posts?error=Missing%20title");
		}

		let imageUrl = getBodyString(req, "imageUrl", { trim: true }) ?? "";
		let imageId = getBodyString(req, "imageId", { trim: true }) ?? "";

		if (req.file) {
			if (!isCloudinaryConfigured) {
				return res.redirect(
					"/admin/posts?error=Image%20uploads%20are%20disabled%20(server%20missing%20Cloudinary%20config)",
				);
			}
			if (
				typeof req.file.mimetype !== "string" ||
				!req.file.mimetype.startsWith("image/")
			) {
				return res.redirect("/admin/posts?error=Only%20images%20are%20allowed");
			}
			const result = await uploadBufferToCloudinary(req.file.buffer, {
				folder: "healthcare/uploads/images",
				resource_type: "image",
			});
			imageUrl = result.secure_url;
			imageId = result.public_id;
		}

		if (!imageUrl) {
			return res.redirect(
				"/admin/posts?error=Missing%20image%20URL%20or%20upload",
			);
		}

		await prisma.blogPost.create({
			data: {
				title,
				imageUrl,
				imageId: imageId || null,
			},
		});

		return res.redirect("/admin/posts?notice=Post%20created");
	},

	/**
	 * Deletes a blog post and its associated image (when configured).
	 */
	async deletePost(req, res) {
		const id = getParamString(req, "id", { trim: true });
		if (!id) {
			return res.redirect("/admin/posts?error=Missing%20post%20id");
		}

		await deleteBlogPostWithImage(id);
		return res.redirect("/admin/posts?notice=Post%20deleted");
	},

	/**
	 * Renders the admin users page.
	 */
	async usersPage(req, res) {
		const users = await prisma.user.findMany({
			orderBy: { createdAt: "desc" },
			select: {
				id: true,
				email: true,
				role: true,
				isActive: true,
				createdAt: true,
			},
		});

		const { error, notice } = getFlashFromQuery(req);

		return res.render("pages/admin/users", {
			profile: req.user,
			users,
			error,
			notice,
		});
	},

	/**
	 * Activates or deactivates a user account.
	 *
	 * Rules:
	 * - You cannot deactivate yourself.
	 * - Admin accounts cannot be deactivated.
	 */
	async setUserActive(req, res) {
		const id = getParamString(req, "id", { trim: true });
		if (!id) {
			return res.redirect("/admin/users?error=Missing%20user%20id");
		}

		if (id === req.user.id) {
			return res.redirect(
				"/admin/users?error=You%20cannot%20deactivate%20your%20own%20account",
			);
		}

		const isActiveRaw = req.body?.isActive;
		const isActive = isActiveRaw === "true" || isActiveRaw === true;

		const target = await prisma.user.findUnique({
			where: { id },
			select: { id: true, role: true },
		});
		if (!target) {
			return res.redirect("/admin/users?error=User%20not%20found");
		}
		if (target.role === "ADMIN" && isActive === false) {
			return res.redirect(
				"/admin/users?error=Admins%20cannot%20be%20deactivated",
			);
		}

		await prisma.user.update({
			where: { id },
			data: { isActive },
		});

		return res.redirect("/admin/users?notice=User%20updated");
	},
};

export default adminController;
