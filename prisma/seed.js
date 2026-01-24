import prisma from "../src/lib/prisma.js";
import seedFoodDataset from "./seeders/food.js";
import seedBlogPosts from "./seeders/posts.js";

const main = async () => {
	await seedBlogPosts();
	await seedFoodDataset();
};

main()
	.then(async () => {
		await prisma.$disconnect();
	})
	.catch(async (error) => {
		console.error(error);
		await prisma.$disconnect();
		process.exit(1);
	});
