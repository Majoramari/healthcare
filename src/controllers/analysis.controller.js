/*
  Purpose:
  - Medical analysis feature controller.
  - Renders the analysis page and provides JSON endpoints for test search, value checking, and record CRUD.
*/

import prisma from "../lib/prisma.js";
import {
	autocompleteByName,
	getFlashFromQuery,
	getParamString,
	getQueryString,
	jsonBadRequest,
	jsonNotFound,
	jsonOk,
} from "../utils/index.js";

/**
 * Evaluates a medical test value against its reference range.
 */
function getStatus({ value, low, high }) {
	if (
		!Number.isFinite(value) ||
		!Number.isFinite(low) ||
		!Number.isFinite(high)
	) {
		return null;
	}
	if (value < low) {
		return "LOW";
	}
	if (value > high) {
		return "HIGH";
	}
	return "NORMAL";
}

const analysisController = {
	/**
	 * Renders the analysis page with recent test records.
	 */
	async index(req, res) {
		const records = await prisma.medicalTestRecord.findMany({
			where: { userId: req.user.id },
			orderBy: { createdAt: "desc" },
			take: 10,
		});

		const { error, notice } = getFlashFromQuery(req);

		return res.render("pages/analysis", {
			profile: req.user,
			records,
			error,
			notice,
		});
	},

	/**
	 * Autocomplete endpoint for medical tests.
	 */
	async searchTests(req, res) {
		const q = getQueryString(req, "q", { trim: true });
		if (q === null) {
			return res.status(400).json({ tests: [] });
		}
		if (!q) {
			return res.json({ tests: [] });
		}

		const tests = await autocompleteByName(prisma.medicalTest, {
			q,
			take: 10,
			includeNormalized: false,
			select: { id: true, name: true, unit: true, low: true, high: true },
		});

		return res.json({ tests });
	},

	/**
	 * Checks a submitted value against a test's reference range.
	 */
	async checkValue(req, res) {
		const testIdRaw = req.body?.testId;
		const valueRaw = req.body?.value;

		if (typeof testIdRaw !== "string" || !testIdRaw) {
			return res.status(400).json({ error: "Missing testId" });
		}

		const value = Number(valueRaw);
		if (!Number.isFinite(value)) {
			return res.status(400).json({ error: "Invalid value" });
		}

		const test = await prisma.medicalTest.findUnique({
			where: { id: testIdRaw },
			select: { id: true, name: true, unit: true, low: true, high: true },
		});
		if (!test) {
			return res.status(404).json({ error: "Test not found" });
		}

		const status = getStatus({ value, low: test.low, high: test.high });
		return res.json({
			test,
			value,
			status,
			range: { low: test.low, high: test.high, unit: test.unit },
		});
	},

	/**
	 * Creates a medical test record for the current user.
	 */
	async addRecord(req, res) {
		const testIdRaw = req.body?.testId;
		const valueRaw = req.body?.value;

		if (typeof testIdRaw !== "string" || !testIdRaw) {
			return res.status(400).json({ error: "Missing testId" });
		}

		const value = Number(valueRaw);
		if (!Number.isFinite(value)) {
			return res.status(400).json({ error: "Invalid value" });
		}

		const test = await prisma.medicalTest.findUnique({
			where: { id: testIdRaw },
			select: { id: true, name: true, unit: true, low: true, high: true },
		});
		if (!test) {
			return res.status(404).json({ error: "Test not found" });
		}

		const status = getStatus({ value, low: test.low, high: test.high });
		if (!status) {
			return res.status(400).json({ error: "Unable to evaluate" });
		}

		await prisma.medicalTestRecord.create({
			data: {
				userId: req.user.id,
				testName: test.name,
				unit: test.unit,
				value,
				low: test.low,
				high: test.high,
				status,
			},
		});

		return jsonOk(res);
	},

	/**
	 * Deletes a medical test record by id (only if it belongs to the current user).
	 */
	async deleteRecord(req, res) {
		const id = getParamString(req, "id", { trim: true });
		if (!id) {
			return jsonBadRequest(res, "Missing id");
		}

		const rec = await prisma.medicalTestRecord.findUnique({
			where: { id },
			select: { id: true, userId: true },
		});
		if (!rec || rec.userId !== req.user.id) {
			return jsonNotFound(res);
		}

		await prisma.medicalTestRecord.delete({ where: { id } });
		return jsonOk(res);
	},
};

export default analysisController;
