/*
  Purpose:
  - Seeds diseases, symptoms, and disease-symptom weights from `public/datasets/symptoms.csv`.
  - Builds normalized symptom names for better search.
*/

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import prisma from "../../src/lib/prisma.js";
import { normalizeSearchText, parseCsv } from "../../src/utils/index.js";

/**
 * Seeds diseases, symptoms, and their linking table.
 */
export default async function seedSymptomsDataset() {
	try {
		const datasetPath = join(
			process.cwd(),
			"public",
			"datasets",
			"symptoms.csv",
		);
		if (!existsSync(datasetPath)) {
			console.log("Skipped seeding symptom dataset (dataset file not found).");
			return;
		}

		const csvRaw = readFileSync(datasetPath, "utf8");
		const rows = parseCsv(csvRaw);
		if (rows.length <= 1) {
			console.log("Skipped seeding symptom dataset (dataset is empty).");
			return;
		}

		const diseaseNames = new Set();
		const symptomNames = new Set();
		const linkWeights = new Map();

		for (const row of rows.slice(1)) {
			const diseaseName = String(row[0] ?? "").trim();
			if (!diseaseName) {
				continue;
			}
			diseaseNames.add(diseaseName);

			for (const symptomCell of row.slice(1)) {
				const symptomName = String(symptomCell ?? "")
					.trim()
					.replace(/_+/g, " ")
					.replace(/\s+/g, " ");
				if (!symptomName) {
					continue;
				}
				symptomNames.add(symptomName);

				const key = `${diseaseName}:::${symptomName}`;
				linkWeights.set(key, (linkWeights.get(key) ?? 0) + 1);
			}
		}

		for (const diseaseName of diseaseNames) {
			await prisma.disease.upsert({
				where: { name: diseaseName },
				create: { name: diseaseName },
				update: {},
			});
		}

		for (const symptomName of symptomNames) {
			await prisma.symptom.upsert({
				where: { name: symptomName },
				create: {
					name: symptomName,
					nameNormalized: normalizeSearchText(symptomName),
				},
				update: { nameNormalized: normalizeSearchText(symptomName) },
			});
		}

		const diseases = await prisma.disease.findMany({
			where: { name: { in: Array.from(diseaseNames) } },
			select: { id: true, name: true },
		});
		const symptoms = await prisma.symptom.findMany({
			where: { name: { in: Array.from(symptomNames) } },
			select: { id: true, name: true },
		});

		const diseaseIdByName = new Map(diseases.map((d) => [d.name, d.id]));
		const symptomIdByName = new Map(symptoms.map((s) => [s.name, s.id]));

		const links = [];
		for (const [key, weight] of linkWeights.entries()) {
			const [diseaseName, symptomName] = key.split(":::");
			const diseaseId = diseaseIdByName.get(diseaseName);
			const symptomId = symptomIdByName.get(symptomName);
			if (!diseaseId || !symptomId) {
				continue;
			}
			links.push({ diseaseId, symptomId, weight });
		}

		if (links.length === 0) {
			console.log(
				"Skipped seeding symptom dataset (no valid disease-symptom links).",
			);
			return;
		}

		await prisma.diseaseSymptom.createMany({
			data: links,
			skipDuplicates: true,
		});

		console.log("✅ Done seeding symptom dataset.");
	} catch (error) {
		console.error("❌ Failed seeding symptom dataset.", error);
		throw error;
	}
}
