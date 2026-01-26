/*
  Purpose:
  - Zod schemas for validating authentication form inputs.
  - Used by `auth.controller.js` for signup/login.
*/

import { z } from "zod";

/**
 * Schema for validating login requests.
 */
export const loginSchema = z.object({
	email: z
		.email({ error: "This is not a valid email address" })
		.transform((v) => v.trim().toLowerCase()),
	password: z.string().min(1, { error: "Password is required" }),
});

/**
 * Schema for validating signup requests.
 */
export const signupSchema = z
	.object({
		email: z
			.email({ error: "This is not a valid email address" })
			.transform((v) => v.trim().toLowerCase()),
		password: z
			.string()
			.min(8, { message: "must be at least 8 characters" })
			.max(32, { message: "must be at most 32 characters" })
			.regex(/^\S+$/, { message: "must not contain spaces" })
			.regex(/[A-Z]/, { message: "must include uppercase letters" })
			.regex(/[a-z]/, { message: "must include lowercase letters" })
			.regex(/[0-9]/, { message: "must include numbers" })
			.regex(/[^A-Za-z0-9]/, { message: "must include special characters" })
			.regex(/^(?!.*(.)\1\1).*$/, {
				message: "cannot contain three repeating characters",
			}),
		confirmPassword: z.string(),
		acceptTerms: z.literal("yes", {
			error: "Please accept the Terms of Service",
		}),
		acceptPrivacy: z.literal("yes", {
			error: "Please accept the Privacy Policy",
		}),
		firstName: z.preprocess(
			(v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
			z
				.string()
				.optional()
				.transform((v) => (typeof v === "string" ? v.trim() : v)),
		),
		lastName: z.preprocess(
			(v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
			z
				.string()
				.optional()
				.transform((v) => (typeof v === "string" ? v.trim() : v)),
		),
		age: z.preprocess(
			(v) => (typeof v === "string" && v.trim() !== "" ? Number(v) : v),
			z
				.number({ error: "Age is required" })
				.int({ error: "Age must be an integer" })
				.min(1, { error: "Age must be between 1 and 120" })
				.max(120, { error: "Age must be between 1 and 120" }),
		),
		gender: z.enum(["male", "female"], { error: "Gender is required" }),
		heightCm: z.preprocess(
			(v) => (typeof v === "string" && v.trim() !== "" ? Number(v) : v),
			z
				.number({ error: "Height is required" })
				.int({ error: "Height must be an integer" })
				.min(50, { error: "Height must be between 50 and 250 cm" })
				.max(250, { error: "Height must be between 50 and 250 cm" }),
		),
		weightKg: z.preprocess(
			(v) => (typeof v === "string" && v.trim() !== "" ? Number(v) : v),
			z
				.number({ error: "Weight is required" })
				.int({ error: "Weight must be an integer" })
				.min(20, { error: "Weight must be between 20 and 400 kg" })
				.max(400, { error: "Weight must be between 20 and 400 kg" }),
		),
	})
	.superRefine((data, ctx) => {
		if (data.confirmPassword !== data.password) {
			ctx.addIssue({
				code: "custom",
				path: ["confirmPassword"],
				message: "Passwords do not match",
			});
		}
	});
