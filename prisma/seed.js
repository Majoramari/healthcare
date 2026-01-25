import prisma from "../src/lib/prisma.js";
import seedAdmin from "./seeders/admin.js";
import seedFoodDataset from "./seeders/food.js";
import seedBlogPosts from "./seeders/posts.js";
import seedSymptomsDataset from "./seeders/symptoms.js";
import seedMedicalTests from "./seeders/tests.js";

const main = async () => {
	console.log("Seeding Admin...");
	await seedAdmin();
	console.log("Seeding blog posts dataset...");
	await seedBlogPosts();
	console.log("Seeding food dataset...");
	await seedFoodDataset();
	console.log("Seeding symptom dataset...");
	await seedSymptomsDataset();
	console.log("Seeding medical tests...");
	await seedMedicalTests();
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
