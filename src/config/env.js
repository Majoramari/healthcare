/*
  Purpose:
  - Centralized environment variable parsing + validation.
  - Fail fast at startup if required configuration is missing.
*/

import { z } from "zod";

/**
 * Builds a Zod schema for an optional non-empty string.
 *
 * - Empty strings are treated as `undefined`.
 * - Useful for optional credentials where users might leave an env var present but blank.
 */
const optionalString = () =>
	z.preprocess(
		(v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
		z.string().min(1).optional(),
	);

const envSchema = z
	.object({
		NODE_ENV: z.enum(["development", "production"]).default("development"),
		PORT: z.preprocess(
			(v) => Number(v),
			z.number().int().positive().default(3000),
		),
		DATABASE_URL: z
			.url({ error: "This is not a valid database URL" })
			.min(1, { error: "Database URL is required" }),
		SESSION_SECRET: z.string().min(1, { error: "Session secret is required" }),

		CLOUDINARY_CLOUD_NAME: optionalString(),
		CLOUDINARY_API_KEY: optionalString(),
		CLOUDINARY_API_SECRET: optionalString(),
	})
	.superRefine((data, ctx) => {
		const anySet = Boolean(
			data.CLOUDINARY_CLOUD_NAME ||
				data.CLOUDINARY_API_KEY ||
				data.CLOUDINARY_API_SECRET,
		);
		const allSet = Boolean(
			data.CLOUDINARY_CLOUD_NAME &&
				data.CLOUDINARY_API_KEY &&
				data.CLOUDINARY_API_SECRET,
		);

		if (anySet && !allSet) {
			ctx.addIssue({
				code: "custom",
				path: ["CLOUDINARY_CLOUD_NAME"],
				message: "Cloudinary config must be set all together",
			});
		}
	});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
	throw new Error(`Environment validation errors:\n\n${parsed.error}`);
}

export default parsed.data;
