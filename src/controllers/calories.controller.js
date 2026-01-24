import prisma from "../lib/prisma.js";

const caloriesController = {
	async getPage(req, res) {
		const logs = await prisma.calorieLog.findMany({
			where: {
				userId: req.user.id,
			},
			orderBy: { createdAt: "desc" },
			take: 20,
		});

		const error = req.query?.error ? String(req.query.error) : null;
		const notice = req.query?.notice ? String(req.query.notice) : null;

		return res.render("pages/calories", {
			profile: req.user,
			logs,
			result: null,
			needs: null,
			error,
			notice,
		});
	},
};

export default caloriesController;
