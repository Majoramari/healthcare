/*
  Purpose:
  - Seeds (or updates) the initial admin user.
  - Reads admin credentials from environment variables. (.env)
*/

import bcrypt from "bcrypt";
import prisma from "../../src/lib/prisma.js";

/**
 * Creates or updates the admin user.
 *
 * Requires:
 * - `ADMIN_EMAIL`
 * - `ADMIN_PASSWORD`
 */
export default async function seedAdmin() {
	try {
		const adminEmail = process.env.ADMIN_EMAIL;
		const adminPassword = process.env.ADMIN_PASSWORD;

		if (!adminEmail || !adminPassword) {
			console.error(
				"⚠️ Admin information is not found in environment variable.",
			);
			process.exit(1);
		}

		const hashedPassword = await bcrypt.hash(adminPassword, 10);

		await prisma.user.upsert({
			where: { email: adminEmail },
			create: {
				role: "ADMIN",
				email: adminEmail,
				password: hashedPassword,
				isActive: true,
				firstName: "Admin",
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
