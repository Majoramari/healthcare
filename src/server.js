/*
  Purpose:
  - Application entrypoint.
  - Configures the Express server, global middleware, EJS view engine, static assets, and route registration.
  - Provides global 404 and error handlers.
*/

import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import session from "express-session";
import morgan from "morgan";
import env from "./config/env.js";
import routes from "./routes/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// HTTP request logger
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

// Parse HTML form posts and JSON.
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.json({ limit: "10mb" }));

// Session-based authentication
app.use(
	session({
		secret: env.SESSION_SECRET,
		resave: false,
		saveUninitialized: false,
		cookie: {
			httpOnly: true,
			sameSite: "lax",
			secure: env.NODE_ENV === "production",
			maxAge: 7 * 24 * 60 * 60 * 1000,
		},
	}),
);

/**
 * Attaches the current session user to the EJS render context.
 *
 * Note:
 * - `requireUser` also sets `res.locals.currentUser` to a richer object for authenticated pages.
 */
app.use((req, res, next) => {
	res.locals.currentUser = req.session?.user;
	return next();
});

// This let you use (Ejs) some kind of HTML like language in javascript
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static assets (Css/Js/Images).
app.use(express.static(path.join(__dirname, "..", "public")));

// register all routes (it should be above 404 and error handler)
app.use("/", routes);

// 404 not found page
app.use((_req, res) => {
	return res.status(404).render("pages/notFound");
});

/**
 * Global Express error handler.
 */
app.use((err, _req, res, _next) => {
	console.error(err);
	return res.status(500).render("pages/error", {
		title: "Error — Heath Care",
		message: "Something went wrong. Please try again.",
	});
});

app.listen(env.PORT, () => {
	console.log(`Server is running on port ${env.PORT}`);
});
