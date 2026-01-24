import prisma from "../../src/lib/prisma.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cloudinary from "../../src/lib/cloudinary.js";

export default async function seedBlogPosts() {
	try {
		const __filename = fileURLToPath(import.meta.url);
		const __dirname = path.dirname(__filename);
		const assetsDir = path.join(__dirname, "..", "..", "public", "assets");

		const posts = [
			{
				title: "Desk strain is a health risk.",
				assetFile: "post_1.jpg",
				publicId: "healthcare/seed/post_1",
			},
			{
				title: "Posture impacts your health.",
				assetFile: "post_2.jpg",
				publicId: "healthcare/seed/post_2",
			},
			{
				title: "Mental health deserves care.",
				assetFile: "post_3.jpg",
				publicId: "healthcare/seed/post_3",
			},
			{
				title: "A drop of blood saves lives.",
				assetFile: "post_4.jpg",
				publicId: "healthcare/seed/post_4",
			},
		];

		for (const post of posts) {
			const assetPath = path.join(assetsDir, post.assetFile);
			const upload = await cloudinary.uploader.upload(assetPath, {
				public_id: post.publicId,
				overwrite: true,
				resource_type: "image",
			});

			const existing = await prisma.blogPost.findFirst({
				where: { title: post.title },
				select: { id: true },
			});

			const data = {
				title: post.title,
				imageUrl: upload.secure_url,
				imageId: upload.public_id,
			};

			if (!existing) {
				await prisma.blogPost.create({ data });
				continue;
			}

			await prisma.blogPost.update({
				where: { id: existing.id },
				data: { imageUrl: data.imageUrl, imageId: data.imageId },
			});
		}

		console.log("✅ Done seeding blog posts dataset.");
	} catch (error) {
		console.error("❌ Failed seeding blog posts dataset.", error);
		throw error;
	}
}
