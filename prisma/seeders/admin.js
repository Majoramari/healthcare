import bcrypt from "bcrypt";
import prisma from "../../src/lib/prisma.js";

export default async function seedAdmin() {
	try {
		const adminEmail = String(process.env.ADMIN_EMAIL);
		const adminPassword = String(process.env.ADMIN_PASSWORD);

		const hashedPassword = await bcrypt.hash(adminPassword, adminPassword);

		await prisma.user.upsert({
			where: { email: adminEmail },
			create: {
				role: "ADMIN",
				email: adminEmail,
				password: hashedPassword,
				isActive: true,
				fullName: "Admin",
			},
			update: {
				role: "ADMIN",
				password: hashedPassword,
				isActive: true,
			},
		});
		console.log("✅ Done seeding Admin.");
	} catch (error) {
		console.error("❌ Failed seeding Admin.", error);
		throw error;
	}
}
