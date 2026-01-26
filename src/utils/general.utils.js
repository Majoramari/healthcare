/*
  Purpose:
  - Small general-purpose helpers shared by controllers, utils, and seeders.
*/

/**
 * Normalizes user-entered search text to improve matching.
 *
 * - Trims
 * - Lowercases
 * - Converts underscore runs to spaces
 * - Collapses whitespace
 *
 * @param {unknown} value
 * @returns {string}
 */
export const normalizeSearchText = (value) => {
	return String(value ?? "")
		.trim()
		.toLowerCase()
		.replace(/_+/g, " ")
		.replace(/\s+/g, " ");
};

/**
 * Parses a CSV string into a 2D array of string cells.
 *
 * Notes:
 * - Trims lines and cells.
 * - Ignores empty lines.
 * - Removes a UTF-8 BOM if present.
 *
 * @param {unknown} csvRaw
 * @returns {string[][]}
 */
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

/**
 * Safely parses a numeric value.
 *
 * @param {unknown} value
 * @returns {number | null}
 */
export const safeNumber = (value) => {
	const n = Number(String(value ?? "").trim());
	return Number.isFinite(n) ? n : null;
};

/**
 * Safely parses and rounds a numeric value to an integer.
 *
 * @param {unknown} value
 * @returns {number | null}
 */
export const safeInt = (value) => {
	const n = safeNumber(value);
	return n === null ? null : Math.round(n);
};
