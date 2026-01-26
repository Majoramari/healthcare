/*
  Purpose:
  - Seeds the food dataset from `public/datasets/food.csv`.
  - Parses CSV rows into Prisma `Food` records with normalized search fields.
*/

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import prisma from "../../src/lib/prisma.js";
import {
	normalizeSearchText,
	parseCsv,
	safeInt,
	safeNumber,
} from "../../src/utils/index.js";

/**
 * Seeds the food dataset.
 *
 * This seeder is designed to be idempotent via `skipDuplicates`.
 */
export default async function seedFoodDataset() {
	try {
		const datasetPath = join(process.cwd(), "public", "datasets", "food.csv");
		if (!existsSync(datasetPath)) {
			console.log("Skipped seeding food dataset (dataset file not found).");
			return;
		}

		const csvRaw = readFileSync(datasetPath, "utf8");
		const rows = parseCsv(csvRaw);
		if (rows.length <= 1) {
			console.log("Skipped seeding food dataset (dataset is empty).");
			return;
		}

		const food = [];
		for (const row of rows.slice(1)) {
			const name = String(row[0] ?? "").trim();
			if (!name) {
				continue;
			}

			const grams = safeInt(row[1]);
			const protein = safeNumber(row[2]);
			const carb = safeNumber(row[3]);
			const df = safeNumber(row[4]);
			const tf = safeNumber(row[5]);
			const calRaw = safeNumber(row[6]);
			const ff = safeNumber(row[7]);

			const calories = Number.isFinite(calRaw)
				? Math.max(0, Math.round(calRaw))
				: 0;

			food.push({
				name,
				nameNormalized: normalizeSearchText(name),
				grams,
				protein,
				carb,
				df,
				tf,
				ff,
				caloriesRaw: calRaw,
				calories,
			});
		}

		if (food.length === 0) {
			console.log("Skipped seeding food dataset (no valid rows).");
			return;
		}

		await prisma.food.createMany({
			data: food,
			skipDuplicates: true,
		});

		console.log("✅ Done seeding food dataset.");
	} catch (error) {
		console.error("❌ Failed seeding food dataset.", error);
		throw error;
	}
}
