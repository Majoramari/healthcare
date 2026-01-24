import cloudinary from "../lib/cloudinary.js";
import prisma from "../lib/prisma.js";

export async function deleteBlogPostWithImage(postId) {
	const post = await prisma.blogPost.findUnique({
		where: { id: postId },
		select: { imageId: true },
	});

	if (post?.imageId) {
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
