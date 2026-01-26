/*
  Purpose:
  - Symptoms feature controller.
  - Renders symptoms page and provides JSON endpoints for symptom search and disease suggestions.
  - Persists disease suggestion results as disease records.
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

const symptomsController = {
	/**
	 * Renders the symptoms page.
	 */
	async index(req, res) {
		const { error, notice } = getFlashFromQuery(req);

		return res.render("pages/symptoms", {
			profile: req.user,
			error,
			notice,
		});
	},

	/**
	 * Autocomplete endpoint for symptoms.
	 *
	 * Response is marked `no-store` because this is user-driven dynamic content.
	 */
	async searchSymptoms(req, res) {
		res.setHeader("Cache-Control", "no-store");
		const q = getQueryString(req, "q", { trim: true });
		if (q === null) {
			return res.status(400).json({ symptoms: [] });
		}
		if (!q) {
			return res.json({ symptoms: [] });
		}

		const symptoms = await autocompleteByName(prisma.symptom, {
			q,
			take: 10,
			select: {
				id: true,
				name: true,
			},
		});

		return res.json({ symptoms });
	},

	/**
	 * Computes disease suggestions from selected symptom ids.
	 */
	async suggestDiseases(req, res) {
		const idsRaw = req.body?.symptomIds;
		if (!Array.isArray(idsRaw) || idsRaw.length === 0) {
			return res.json({ diseases: [] });
		}

		const symptomIds = idsRaw.filter((x) => typeof x === "string" && x);
		if (symptomIds.length === 0) {
			return res.json({ diseases: [] });
		}

		const grouped = await prisma.diseaseSymptom.groupBy({
			by: ["diseaseId"],
			where: { symptomId: { in: symptomIds } },
			_sum: { weight: true },
			_count: { symptomId: true },
			orderBy: { _sum: { weight: "desc" } },
			take: 10,
		});

		if (!grouped.length) {
			return res.json({ diseases: [] });
		}

		const diseaseIds = grouped.map((g) => g.diseaseId);
		const diseases = await prisma.disease.findMany({
			where: { id: { in: diseaseIds } },
			select: { id: true, name: true },
		});
		const diseaseById = new Map(diseases.map((d) => [d.id, d]));

		const maxScore = Math.max(
			...grouped.map((g) => Number(g._sum.weight ?? 0)),
		);

		const symptomCount = symptomIds.length;
		const confidence = Math.min(1, symptomCount / 4);

		const results = grouped
			.map((g) => {
				const disease = diseaseById.get(g.diseaseId);
				if (!disease) {
					return null;
				}
				const score = Number(g._sum.weight ?? 0);
				const base = maxScore > 0 ? (score / maxScore) * 100 : 0;
				const probability = Math.max(
					0,
					Math.min(100, Math.round(base * confidence)),
				);
				return {
					diseaseId: disease.id,
					diseaseName: disease.name,
					score,
					matchedSymptoms: Number(g._count.symptomId ?? 0),
					probability,
				};
			})
			.filter(Boolean);

		return res.json({
			diseases: results,
			context: {
				age: req.user.age ?? null,
				gender: req.user.gender ?? null,
				symptomCount: symptomIds.length,
			},
		});
	},

	/**
	 * Persists a disease suggestion result for the current user.
	 */
	async addDiseaseRecord(req, res) {
		const diseaseNameRaw = req.body?.diseaseName;
		const probabilityRaw = req.body?.probability;
		const symptomsRaw = req.body?.symptoms;

		if (typeof diseaseNameRaw !== "string" || !diseaseNameRaw.trim()) {
			return res.status(400).json({ error: "Missing diseaseName" });
		}

		const probability = Number(probabilityRaw);
		if (!Number.isFinite(probability) || probability < 0 || probability > 100) {
			return res.status(400).json({ error: "Invalid probability" });
		}

		const symptoms = Array.isArray(symptomsRaw)
			? symptomsRaw.filter((x) => typeof x === "string" && x.trim())
			: [];

		await prisma.diseaseRecord.create({
			data: {
				userId: req.user.id,
				diseaseName: diseaseNameRaw.trim(),
				probability: Math.round(probability),
				symptoms,
				age: req.user.age ?? null,
				gender: req.user.gender ?? null,
			},
		});

		return jsonOk(res);
	},

	/**
	 * Deletes a disease record by id (only if it belongs to the current user).
	 */
	async deleteDiseaseRecord(req, res) {
		const id = getParamString(req, "id", { trim: true });
		if (!id) {
			return jsonBadRequest(res, "Missing id");
		}

		const rec = await prisma.diseaseRecord.findUnique({
			where: { id },
			select: { id: true, userId: true },
		});
		if (!rec || rec.userId !== req.user.id) {
			return jsonNotFound(res);
		}

		await prisma.diseaseRecord.delete({ where: { id } });
		return jsonOk(res);
	},
};

export default symptomsController;
