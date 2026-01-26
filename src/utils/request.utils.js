/*
  Purpose:
  - Small helpers for safely reading string values from Express request objects.
  - Keeps controller input parsing consistent.
*/

/**
 * Reads a string from `req.query[key]`.
 */
export function getQueryString(req, key, { trim = false } = {}) {
	const value = req.query?.[key];
	if (typeof value !== "string") {
		return null;
	}
	return trim ? value.trim() : value;
}

/**
 * Reads a string from `req.params[key]`.
 */
export function getParamString(req, key, { trim = false } = {}) {
	const value = req.params?.[key];
	if (typeof value !== "string") {
		return null;
	}
	return trim ? value.trim() : value;
}

/**
 * Reads a string from `req.body[key]`.
 */
export function getBodyString(req, key, { trim = false } = {}) {
	const value = req.body?.[key];
	if (typeof value !== "string") {
		return null;
	}
	return trim ? value.trim() : value;
}

/**
 * Extracts `error` and `notice` strings from the query string.
 */
export function getFlashFromQuery(req) {
	const error = getQueryString(req, "error", { trim: true });
	const notice = getQueryString(req, "notice", { trim: true });

	return {
		error: error ? String(error) : null,
		notice: notice ? String(notice) : null,
	};
}
