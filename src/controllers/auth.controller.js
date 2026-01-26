/*
  Purpose:
  - Authentication controller for signup/login/logout.
  - Performs input validation, password hashing, and session user creation.
*/

import bcrypt from "bcrypt";
import prisma from "../lib/prisma.js";
import { getQueryString } from "../utils/index.js";
import { loginSchema, signupSchema } from "../validators/auth.validator.js";

/**
 * Computes a safe post-auth redirect path.
 *
 * This prevents open redirects by only allowing a local path beginning with `/`.
 */
function safeRedirect(req) {
	const next = getQueryString(req, "next");
	if (!next) {
		return "/";
	}
	if (!next.startsWith("/")) {
		return "/";
	}
	return next;
}

function renderLoginError(req, res, error, email) {
	return res.status(400).render("pages/auth/login", {
		error,
		values: { email },
		next: safeRedirect(req),
	});
}

const authController = {
	/**
	 * Renders the signup page.
	 */
	signupPage(_req, res) {
		return res.render("pages/auth/signup", { error: null, values: {} });
	},

	/**
	 * Checks if an email address is already in use.
	 */
	async checkEmail(req, res) {
		const emailRaw = getQueryString(req, "email", { trim: true });
		if (emailRaw === null) {
			return res.status(400).json({ available: false });
		}

		const email = emailRaw.toLowerCase();
		if (!email) {
			return res.status(400).json({ available: false });
		}

		const existing = await prisma.user.findUnique({ where: { email } });
		return res.json({ available: !existing });
	},

	/**
	 * Creates a new user account.
	 *
	 * - Validates input with Zod.
	 * - Hashes the password.
	 * - Creates the user record.
	 * - Establishes a session.
	 */
	async postSignup(req, res) {
		const parsed = signupSchema.safeParse(req.body);
		if (!parsed.success) {
			const message =
				parsed.error.issues?.[0]?.message ?? "Invalid signup data";
			return res.status(400).render("pages/auth/signup", {
				error: message,
				values: {
					email: req.body?.email,
					acceptTerms: req.body?.acceptTerms,
					acceptPrivacy: req.body?.acceptPrivacy,
					firstName: req.body?.firstName,
					lastName: req.body?.lastName,
					age: req.body?.age,
					gender: req.body?.gender,
					heightCm: req.body?.heightCm,
					weightKg: req.body?.weightKg,
				},
			});
		}

		const existing = await prisma.user.findUnique({
			where: { email: parsed.data.email },
		});
		if (existing) {
			return res.status(400).render("pages/auth/signup", {
				error: "Email is already in use",
				values: {
					email: parsed.data.email,
					acceptTerms: req.body?.acceptTerms,
					acceptPrivacy: req.body?.acceptPrivacy,
					firstName: parsed.data.firstName,
					lastName: parsed.data.lastName,
					age: parsed.data.age,
					gender: parsed.data.gender,
					heightCm: parsed.data.heightCm,
					weightKg: parsed.data.weightKg,
				},
			});
		}

		const firstName = parsed.data.firstName;
		const lastName = parsed.data.lastName;

		const passwordHash = await bcrypt.hash(parsed.data.password, 10);
		const user = await prisma.user.create({
			data: {
				email: parsed.data.email,
				password: passwordHash,
				firstName,
				lastName,
				age: parsed.data.age,
				gender: parsed.data.gender === "male" ? "MALE" : "FEMALE",
				heightCm: parsed.data.heightCm,
				weightKg: parsed.data.weightKg,
			},
		});

		req.session.user = { id: user.id, email: user.email, role: user.role };
		return res.redirect(safeRedirect(req));
	},

	/**
	 * Renders the login page.
	 *
	 * @param {import("express").Request} req
	 * @param {import("express").Response} res
	 */
	loginPage(req, res) {
		const error = getQueryString(req, "error", { trim: true });
		return res.render("pages/auth/login", {
			error: error ? error : null,
			values: { email: "" },
			next: safeRedirect(req),
		});
	},

	/**
	 * Authenticates an existing user.
	 *
	 * - Validates input with Zod.
	 * - Checks password hash.
	 * - Establishes a session.
	 */
	async postLogin(req, res) {
		const parsed = loginSchema.safeParse(req.body);
		if (!parsed.success) {
			const message = parsed.error.issues?.[0]?.message ?? "Invalid login data";
			return renderLoginError(req, res, message, req.body?.email ?? "");
		}

		const user = await prisma.user.findUnique({
			where: { email: parsed.data.email },
		});
		if (!user) {
			return renderLoginError(
				req,
				res,
				"Invalid email or password",
				parsed.data.email,
			);
		}

		const ok = await bcrypt.compare(parsed.data.password, user.password);
		if (!ok) {
			return renderLoginError(
				req,
				res,
				"Invalid email or password",
				parsed.data.email,
			);
		}

		req.session.user = { id: user.id, email: user.email, role: user.role };
		return res.redirect(safeRedirect(req));
	},

	/**
	 * Destroys the current session and clears the session cookie.
	 */
	postLogout(req, res) {
		req.session.destroy(() => {
			res.clearCookie("connect.sid");
			return res.redirect("/");
		});
	},
};

export default authController;
