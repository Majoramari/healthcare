/*
  Purpose:
  - Utility helpers related to blog posts.
  - Keeps controller code small and centralizes cross-service operations (DB + Cloudinary).
*/

import cloudinary, { isCloudinaryConfigured } from "../lib/cloudinary.js";
import prisma from "../lib/prisma.js";

/**
 * Deletes a blog post and (when configured) also deletes its Cloudinary image.
 *
 * Notes:
 * - If Cloudinary is not configured, the DB delete still proceeds.
 * - Cloudinary delete failures are logged but do not block deleting the DB record.
 *
 * @param {string} postId
 * @returns {Promise<import("../generated/prisma/client.ts").BlogPost>}
 */
export async function deleteBlogPostWithImage(postId) {
	const post = await prisma.blogPost.findUnique({
		where: { id: postId },
		select: { imageId: true },
	});

	if (post?.imageId && isCloudinaryConfigured) {
		try {
			await cloudinary.uploader.destroy(post.imageId, {
				resource_type: "image",
			});
		} catch (error) {
			console.error("Failed to delete Cloudinary image", error);
		}
	}

	return prisma.blogPost.delete({ where: { id: postId } });
}
