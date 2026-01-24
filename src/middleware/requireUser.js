import prisma from "../lib/prisma.js";

export default async function requireUser(req, res, next) {
	const sessionUser = req.session?.user;
	if (!sessionUser?.id) {
		const nextUrl = encodeURIComponent(req.originalUrl || "/");
		return res.redirect(`/login?next=${nextUrl}`);
	}

	const user = await prisma.user.findUnique({
		where: { id: sessionUser.id },
		select: {
			id: true,
			email: true,
			role: true,
			isActive: true,
			firstName: true,
			lastName: true,
			age: true,
			gender: true,
			heightCm: true,
			weightKg: true,
		},
	});

	if (!user || !user.isActive) {
		res.session?.destroy(() => {
			res.redirect("/login");
		});
		return;
	}

	req.user = user;
	res.locals.currentUser = {
		id: user.id,
		email: user.email,
		role: user.role,
		fullName: `${user.firstName} ${user.lastName}`,
	};

	return next();
}
