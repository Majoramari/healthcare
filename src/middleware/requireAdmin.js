/*
  Purpose:
  - Authorization middleware for admin-only routes.
  - Assumes `requireUser()` has already populated `req.user`.
*/

/**
 * Requires the authenticated user to have the ADMIN role.
 */
export default function requireAdmin(req, res, next) {
	if (!req.user || req.user.role !== "ADMIN") {
		return res.status(403).render("pages/forbidden", {
			title: "Forbidden — Health Care",
		});
	}
	return next();
}
