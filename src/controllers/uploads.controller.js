import cloudinary from "../lib/cloudinary.js";

function uploadBufferToCloudinary(buffer, options) {
	return new Promise((resolve, reject) => {
		const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
			if (error) {
				reject(error);
				return;
			}
			resolve(result);
		});
		stream.end(buffer);
	});
}

const uploadsController = {
	async uploadImage(req, res) {
		if (!req.file) {
			return res.status(400).json({ error: "Missing image file" });
		}

		if (typeof req.file.mimetype !== "string" || !req.file.mimetype.startsWith("image/")) {
			return res.status(400).json({ error: "Only image uploads are allowed" });
		}

		const result = await uploadBufferToCloudinary(req.file.buffer, {
			folder: "healthcare/uploads/images",
			resource_type: "image",
		});

		return res.json({
			imageUrl: result.secure_url,
			publicId: result.public_id,
			width: result.width,
			height: result.height,
		});
	},
};

export default uploadsController;
