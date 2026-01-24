import prisma from "../lib/prisma.js";

const profileController = {
	async index(req, res) {
		const user = await prisma.user.findUnique({
			where: {
				id: req.user.id,
			},
		});

		const [diseaseRecords, calorieLogs] = await Promise.all([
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
		]);

		return res.render("pages/profile", {
			user: {
				...user,
				diseaseRecords,
				calorieLogs,
			},
		});
	},

	getEdit(req, res) {
		return res.render("pages/profileEdit", { user: req.user });
	},

	async postEdit(req, res) {
		const age = req.body?.age ? Number(req.body.age) : null;
		const heightCm = req.body?.heightCm ? Number(req.body.heightCm) : null;
		const weightKg = req.body?.weightKg ? Number(req.body.weightKg) : null;
		const genderRaw = typeof req.body?.gender === "string" ? req.body.gender : null;
		const gender = genderRaw === "male" ? "MALE" : genderRaw === "female" ? "FEMALE" : null;

		await prisma.user.update({
			where: { id: req.user.id },
			data: {
				firstName:
					typeof req.body?.firstName === "string" ? req.body.firstName : null,
				lastName:
					typeof req.body?.lastName === "string" ? req.body.lastName : null,
				age: Number.isFinite(age) ? age : null,
				gender,
				heightCm: Number.isFinite(heightCm) ? heightCm : null,
				weightKg: Number.isFinite(weightKg) ? weightKg : null,
			},
		});

		return res.redirect("/profile");
	},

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
