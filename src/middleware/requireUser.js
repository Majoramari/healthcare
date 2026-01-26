/*
  Purpose:
  - Authentication + authorization middleware.
  - Ensures a session user exists, the user is active in the database, and optionally blocks certain roles.
  - On failure, redirects to login (HTML) or returns a 403 JSON response for API requests.
*/

import prisma from "../lib/prisma.js";

/**
 * Creates an Express middleware that requires an authenticated user.
 */
export default function requireUser({ disallowRoles = [] } = {}) {
	return async function requireUserMiddleware(req, res, next) {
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
			const message = !user
				? "Your session has expired. Please log in again."
				: "This account is deactivated by an admin.";

			const nextUrl = encodeURIComponent(req.originalUrl || "/");
			const error = encodeURIComponent(message);
			return req.session?.destroy(() => {
				res.clearCookie("connect.sid");
				res.redirect(`/login?error=${error}&next=${nextUrl}`);
			});
		}

		if (
			Array.isArray(disallowRoles) &&
			disallowRoles.length &&
			disallowRoles.includes(user.role)
		) {
			const wantsJson =
				String(req.headers?.accept ?? "").includes("application/json") ||
				String(req.originalUrl ?? "").startsWith("/api/");

			if (wantsJson) {
				return res.status(403).json({ error: "Forbidden" });
			}

			return res.status(403).render("pages/forbidden", {
				title: "Forbidden — Health Care",
			});
		}

		req.user = user;
		res.locals.currentUser = {
			id: user.id,
			email: user.email,
			role: user.role,
			fullName: `${user.firstName} ${user.lastName}`,
		};

		return next();
	};
}
