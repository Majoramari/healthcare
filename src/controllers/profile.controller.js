/*
  Purpose:
  - Profile controller for viewing and editing the current user's profile.
  - Includes account deletion.
*/

import prisma from "../lib/prisma.js";
import { calculateBmrKcalPerDay, getBodyString } from "../utils/index.js";

const profileController = {
	/**
	 * Renders the profile page with a small recent activity summary.
	 */
	async index(req, res) {
		const user = await prisma.user.findUnique({
			where: {
				id: req.user.id,
			},
		});

		const bmr = calculateBmrKcalPerDay(user);
		const dailyCalorieNeedsBmr = bmr === null ? null : Math.round(bmr);

		const [diseaseRecords, calorieLogs, medicalTestRecords] = await Promise.all(
			[
				prisma.diseaseRecord.findMany({
					where: { userId: req.user.id },
					orderBy: { createdAt: "desc" },
					take: 10,
				}),
				prisma.calorieLog.findMany({
					where: { userId: req.user.id },
					orderBy: { createdAt: "desc" },
					take: 10,
				}),
				prisma.medicalTestRecord.findMany({
					where: { userId: req.user.id },
					orderBy: { createdAt: "desc" },
					take: 10,
				}),
			],
		);

		return res.render("pages/profile", {
			dailyCalorieNeedsBmr,
			user: {
				...user,
				diseaseRecords,
				calorieLogs,
				medicalTestRecords,
			},
		});
	},

	/**
	 * Renders the profile edit page.
	 */
	getEdit(req, res) {
		return res.render("pages/profileEdit", { user: req.user });
	},

	/**
	 * Updates profile fields for the current user.
	 */
	async postEdit(req, res) {
		const age = req.body?.age ? Number(req.body.age) : null;
		const heightCm = req.body?.heightCm ? Number(req.body.heightCm) : null;
		const weightKg = req.body?.weightKg ? Number(req.body.weightKg) : null;
		const genderRaw = getBodyString(req, "gender", { trim: true });
		const gender =
			genderRaw === "male" ? "MALE" : genderRaw === "female" ? "FEMALE" : null;

		await prisma.user.update({
			where: { id: req.user.id },
			data: {
				firstName: getBodyString(req, "firstName"),
				lastName: getBodyString(req, "lastName"),
				age: Number.isFinite(age) ? age : null,
				gender,
				heightCm: Number.isFinite(heightCm) ? heightCm : null,
				weightKg: Number.isFinite(weightKg) ? weightKg : null,
			},
		});

		return res.redirect("/profile");
	},

	/**
	 * Deletes the current user's account and destroys the session.
	 */
	async deleteAccount(req, res) {
		await prisma.user.delete({
			where: {
				id: req.user.id,
			},
		});

		req.session.destroy(() => {
			res.clearCookie("connect.sid");
			return res.redirect("/");
		});
	},
};

export default profileController;
