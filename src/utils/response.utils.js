export function jsonOk(res, extra = undefined) {
	if (extra && typeof extra === "object") {
		return res.json({ ok: true, ...extra });
	}
	return res.json({ ok: true });
}

export function jsonBadRequest(res, error) {
	return res.status(400).json({ error });
}

export function jsonNotFound(res, error = "Not found") {
	return res.status(404).json({ error });
}
