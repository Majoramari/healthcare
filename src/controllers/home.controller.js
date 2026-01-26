/*
  Purpose:
  - Renders public pages (home/landing) and static legal pages.
*/

import prisma from "../lib/prisma.js";

const homeController = {
	/**
	 * Render home page.
	 * - If logged in, shows blog posts (managed by admin).
	 * - If logged out, shows landing hero.
	 */
	async index(_req, res) {
		const posts = await prisma.blogPost.findMany({
			orderBy: { createdAt: "desc" },
		});
		return res.render("pages/home", { posts });
	},

	/**
	 * Render terms page.
	 */
	terms(_req, res) {
		return res.render("pages/terms");
	},

	/**
	 * Render privacy page.
	 */
	privacy(_req, res) {
		return res.render("pages/privacy");
	},
};

export default homeController;
