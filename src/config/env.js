import { z } from "zod";

const envSchema = z
	.object({
		NODE_ENV: z.enum(["development", "production"]),
		PORT: z.preprocess(
			(v) => Number(v),
			z.number().int().positive().default(3000),
		),
		DATABASE_URL: z
			.url({ error: "This is not a valid database URL" })
			.min(1, { error: "Database URL is required" }),
		SESSION_SECRET: z.string().min(1, { error: "Session secret is required" }),

		CLOUDINARY_CLOUD_NAME: z
			.string()
			.min(1, { error: "Cloudinary cloud name is required" }),
		CLOUDINARY_API_KEY: z
			.string()
			.min(1, { error: "Cloudinary API key is required" }),
		CLOUDINARY_API_SECRET: z
			.string()
			.min(1, { error: "Cloudinary API secret is required" }),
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
