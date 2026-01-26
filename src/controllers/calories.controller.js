/*
  Purpose:
  - Calories feature controller.
  - Renders the calories page and provides JSON endpoints for food search and calorie log CRUD.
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

const caloriesController = {
	/**
	 * Renders the calories page with recent logs.
	 */
	async index(req, res) {
		// Fetch user's calorie log from the database
		const logs = await prisma.calorieLog.findMany({
			where: {
				userId: req.user.id,
			},
			orderBy: { createdAt: "desc" },
			take: 20,
		});

		const { error, notice } = getFlashFromQuery(req);

		return res.render("pages/calories", {
			profile: req.user,
			logs,
			result: null,
			needs: null,
			error,
			notice,
		});
	},

	/**
	 * Autocomplete endpoint for foods.
	 */
	async searchFoods(req, res) {
		const q = getQueryString(req, "q", { trim: true });
		if (q === null) {
			return res.status(400).json({ foods: [] });
		}
		if (q.length < 1) {
			return res.json({ foods: [] });
		}

		const foods = await autocompleteByName(prisma.food, {
			q,
			take: 10,
			select: {
				id: true,
				name: true,
				calories: true,
				grams: true,
			},
		});

		return res.json({ foods });
	},

	/**
	 * Adds one or more foods to the user's calorie log.
	 *
	 * Expects `{ items: [{ foodId, quantity }] }`.
	 */
	async addToLog(req, res) {
		const itemsRaw = req.body?.items;
		if (!Array.isArray(itemsRaw) || itemsRaw.length === 0) {
			return res.status(400).json({ error: "No items provided" });
		}

		const requested = itemsRaw
			.map((item) => {
				const foodId = typeof item?.foodId === "string" ? item.foodId : null;
				const quantity = Number(item?.quantity);
				if (!foodId || !Number.isFinite(quantity) || quantity <= 0) {
					return null;
				}
				return {
					foodId,
					quantity: Math.round(quantity * 4) / 4,
				};
			})
			.filter(Boolean);

		if (requested.length === 0) {
			return res.status(400).json({ error: "Invalid items" });
		}

		const foodIds = [...new Set(requested.map((x) => x.foodId))];
		const foods = await prisma.food.findMany({
			where: { id: { in: foodIds } },
			select: { id: true, name: true, calories: true },
		});
		const foodById = new Map(foods.map((f) => [f.id, f]));

		const now = new Date();
		const logRows = requested
			.map((item) => {
				const food = foodById.get(item.foodId);
				if (!food) {
					return null;
				}
				return {
					userId: req.user.id,
					date: now,
					foodName: food.name,
					quantity: item.quantity,
					calories: Math.max(0, Math.round(food.calories * item.quantity)),
				};
			})
			.filter(Boolean);

		if (logRows.length === 0) {
			return res.status(400).json({ error: "No valid foods" });
		}

		await prisma.calorieLog.createMany({
			data: logRows,
		});

		return jsonOk(res, { count: logRows.length });
	},

	/**
	 * Deletes a calorie log entry.
	 */
	async deleteLog(req, res) {
		const id = getParamString(req, "id", { trim: true });
		if (!id) {
			return jsonBadRequest(res, "Missing id");
		}

		const log = await prisma.calorieLog.findUnique({
			where: { id },
			select: { id: true, userId: true },
		});

		if (!log || log.userId !== req.user.id) {
			return jsonNotFound(res);
		}

		await prisma.calorieLog.delete({ where: { id } });
		return jsonOk(res);
	},
};

export default caloriesController;
