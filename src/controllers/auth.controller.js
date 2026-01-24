import bcrypt from "bcrypt";
import prisma from "../lib/prisma.js";
import { loginSchema, signupSchema } from "../validators/auth.validator.js";

// Only allow redirects to local paths.
function safeRedirect(req) {
	const next = req.query?.next;
	if (typeof next !== "string") {
		return "/";
	}
	if (!next.startsWith("/")) {
		return "/";
	}
	return next;
}

const authController = {
	// Render signup page.
	getSignup(_req, res) {
		return res.render("pages/auth/signup", { error: null, values: {} });
	},

	// Check if email exist
	async checkEmail(req, res) {
		const emailRaw = req.query?.email;
		if (typeof emailRaw !== "string") {
			return res.status(400).json({ available: false });
		}

		const email = emailRaw.trim().toLowerCase();
		if (!email) {
			return res.status(400).json({ available: false });
		}

		const existing = await prisma.user.findUnique({ where: { email } });
		return res.json({ available: !existing });
	},

	// Create a new user account.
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

	// Render login page.
	getLogin(req, res) {
		return res.render("pages/auth/login", {
			error: null,
			values: { email: "" },
			next: safeRedirect(req),
		});
	},

	async postLogin(req, res) {
		const parsed = loginSchema.safeParse(req.body);
		if (!parsed.success) {
			const message = parsed.error.issues?.[0]?.message ?? "Invalid login data";
			return res.status(400).render("pages/auth/login", {
				error: message,
				values: { email: req.body?.email ?? "" },
				next: safeRedirect(req),
			});
		}

		const user = await prisma.user.findUnique({
			where: { email: parsed.data.email },
		});
		if (!user) {
			return res.status(400).render("pages/auth/login", {
				error: "Invalid email or password",
				values: { email: parsed.data.email },
				next: safeRedirect(req),
			});
		}

		const ok = await bcrypt.compare(parsed.data.password, user.password);
		if (!ok) {
			return res.status(400).render("pages/auth/login", {
				error: "Invalid email or password",
				values: { email: parsed.data.email },
				next: safeRedirect(req),
			});
		}

		req.session.user = { id: user.id, email: user.email, role: user.role };
		return res.redirect(safeRedirect(req));
	},

	postLogout(req, res) {
		req.session.destroy(() => {
			res.clearCookie("connect.sid");
			return res.redirect("/");
		});
	},
};

export default authController;
