/*
  Purpose:
  - Reusable Prisma autocomplete helper for models that have a `name` field.
  - Optionally searches a normalized field for better matching.
*/

import { normalizeSearchText } from "./general.utils.js";

function levenshteinDistance(a, b, maxDistance) {
	if (a === b) {
		return 0;
	}

	const aLen = a.length;
	const bLen = b.length;

	if (aLen === 0) {
		return bLen;
	}
	if (bLen === 0) {
		return aLen;
	}

	if (typeof maxDistance === "number" && Math.abs(aLen - bLen) > maxDistance) {
		return maxDistance + 1;
	}

	const v0 = new Array(bLen + 1);
	const v1 = new Array(bLen + 1);

	for (let j = 0; j <= bLen; j += 1) {
		v0[j] = j;
	}

	for (let i = 0; i < aLen; i += 1) {
		v1[0] = i + 1;
		let rowMin = v1[0];

		for (let j = 0; j < bLen; j += 1) {
			const cost = a[i] === b[j] ? 0 : 1;
			v1[j + 1] = Math.min(v1[j] + 1, v0[j + 1] + 1, v0[j] + cost);
			rowMin = Math.min(rowMin, v1[j + 1]);
		}

		if (typeof maxDistance === "number" && rowMin > maxDistance) {
			return maxDistance + 1;
		}

		for (let j = 0; j <= bLen; j += 1) {
			v0[j] = v1[j];
		}
	}

	return v0[bLen];
}

/**
 * Generic autocomplete helper for Prisma models.
 *
 * The model must support `findMany` with `where`, `select`, `take`, and `orderBy`.
 */
export const autocompleteByName = async (
	model,
	{
		q,
		take = 10,
		select,
		includeNormalized = true,
		orderBy = { name: "asc" },
		fuzzy = true,
	},
) => {
	const raw = typeof q === "string" ? q.trim() : "";
	if (!raw) {
		return [];
	}

	const or = [{ name: { contains: raw, mode: "insensitive" } }];
	if (includeNormalized) {
		const qNorm = normalizeSearchText(raw);
		or.push({ nameNormalized: { contains: qNorm } });
	}

	const results = await model.findMany({
		where: {
			OR: or,
		},
		select,
		orderBy,
		take,
	});

	if (results.length > 0 || !fuzzy) {
		return results;
	}

	const qNorm = normalizeSearchText(raw);
	const prefix = qNorm.slice(0, Math.min(2, qNorm.length));
	if (prefix.length < 2) {
		return results;
	}

	const fuzzyOr = [{ name: { startsWith: prefix, mode: "insensitive" } }];
	if (includeNormalized) {
		fuzzyOr.push({ nameNormalized: { startsWith: prefix } });
	}

	const candidates = await model.findMany({
		where: {
			OR: fuzzyOr,
		},
		select,
		orderBy,
		take: Math.max(take, 50),
	});

	const ranked = [...candidates].sort((a, b) => {
		const aName = normalizeSearchText(a?.name);
		const bName = normalizeSearchText(b?.name);
		const aDist = levenshteinDistance(qNorm, aName, 4);
		const bDist = levenshteinDistance(qNorm, bName, 4);
		if (aDist !== bDist) {
			return aDist - bDist;
		}
		return aName.localeCompare(bName);
	});

	return ranked.slice(0, take);
};
