export const normalizeSearchText = (value) => {
	return String(value ?? "")
		.trim()
		.toLowerCase()
		.replace(/_+/g, " ")
		.replace(/\s+/g, " ");
};

export const parseCsv = (csvRaw) => {
	const lines = String(csvRaw ?? "")
		.replace(/^\uFEFF/, "")
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);

	return lines.map((line) =>
		line.split(",").map((cell) => String(cell ?? "").trim()),
	);
};

export const safeNumber = (value) => {
	const n = Number(String(value ?? "").trim());
	return Number.isFinite(n) ? n : null;
};

export const safeInt = (value) => {
	const n = safeNumber(value);
	return n === null ? null : Math.round(n);
};
