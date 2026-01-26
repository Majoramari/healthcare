/*
  Purpose:
  - Creates and exports a Cloudinary client.
  - Makes Cloudinary configuration optional (uploads/deletes are disabled when not configured).
*/

import { v2 as cloudinary } from "cloudinary";
import env from "../config/env.js";

/**
 * Whether Cloudinary credentials are fully configured.
 *
 * When false:
 * - code may still import the client, but should avoid calling upload/destroy APIs.
 */
export const isCloudinaryConfigured = Boolean(
	env.CLOUDINARY_CLOUD_NAME &&
		env.CLOUDINARY_API_KEY &&
		env.CLOUDINARY_API_SECRET,
);

if (isCloudinaryConfigured) {
	cloudinary.config({
		cloud_name: env.CLOUDINARY_CLOUD_NAME,
		api_key: env.CLOUDINARY_API_KEY,
		api_secret: env.CLOUDINARY_API_SECRET,
	});
} else if (env.NODE_ENV !== "production") {
	console.warn(
		"Cloudinary is not configured. Image uploads/deletes will be disabled. Set CLOUDINARY_* env vars to enable.",
	);
}

/**
 * Uploads a file buffer to Cloudinary using the upload stream API.
 *
 * Note:
 * - This helper requires Cloudinary to be configured. Callers should either guard with
 *   `isCloudinaryConfigured` or handle the thrown error.
 */
export function uploadBufferToCloudinary(buffer, options) {
	if (!isCloudinaryConfigured) {
		throw new Error("Cloudinary is not configured");
	}

	return new Promise((resolve, reject) => {
		const stream = cloudinary.uploader.upload_stream(
			options,
			(error, result) => {
				if (error) {
					reject(error);
					return;
				}
				resolve(result);
			},
		);
		stream.end(buffer);
	});
}

export default cloudinary;
