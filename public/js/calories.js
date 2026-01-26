/*
  Purpose:
  - Client-side logic for the calories page.
  - Provides food search + multi-select UI, totals calculation, log submission, and swipe-to-delete.
*/

import { enableSwipeToDelete } from "./lib/swipeToDelete.js";
import { autoDismissToasts } from "./lib/toast.js";
import { createTypeaheadMultiSelect } from "./lib/typeaheadMultiSelect.js";

const input = document.getElementById("caloriesFoodSearch");
const suggestionsEl = document.getElementById("caloriesSuggestions");
const selectedListEl = document.getElementById("caloriesSelectedList");
const emptyEl = document.getElementById("caloriesEmpty");
const totalEl = document.getElementById("caloriesTotal");
const submitBtn = document.getElementById("caloriesSubmit");
const clearBtn = document.getElementById("caloriesClear");

/**
 * Formats a number as a rounded integer string.
 */
function formatNumber(n) {
	if (!Number.isFinite(n)) {
		return "0";
	}
	return String(Math.round(n));
}

/**
 * Computes the total calories for selected items.
 */
function calcTotalCalories(items) {
	let total = 0;
	for (const item of items) {
		total += Math.round(
			Number(item.calories ?? 0) * Number(item.quantity ?? 1),
		);
	}
	return total;
}

/**
 * Updates the total calories UI.
 */
function updateTotals(items) {
	if (!totalEl) {
		return;
	}
	totalEl.textContent = formatNumber(calcTotalCalories(items));
}

/**
 * Fetches autocomplete suggestions for foods.
 */
async function fetchFoods(q, { signal }) {
	const res = await fetch(`/api/foods?q=${encodeURIComponent(q)}`, {
		signal,
		headers: { Accept: "application/json" },
	});
	if (!res.ok) {
		return [];
	}
	const data = await res.json();
	return Array.isArray(data?.foods) ? data.foods : [];
}

const picker = createTypeaheadMultiSelect({
	input,
	suggestionsEl,
	selectedListEl,
	emptyEl,
	submitBtn,
	clearBtn,
	fetchItems: fetchFoods,
	getKey: (item) => (typeof item?.id === "string" ? item.id : null),
	prepareItem: (item) => ({
		id: item.id,
		name: String(item.name ?? ""),
		calories: Number(item.calories ?? 0),
		quantity: 1,
	}),
	suggestionClassName: "calories-suggestion",
	renderSuggestion: (food) =>
		`<div><strong>${food.name}</strong></div><div class="muted">${food.calories} kcal</div>`,
	renderSelectedItem: (item, { onRemove, onUpdate }) => {
		const row = document.createElement("div");
		row.className = "calories-selected-item";

		const left = document.createElement("div");
		left.className = "calories-selected-info";
		left.innerHTML = `<strong>${item.name}</strong><div class="muted">${item.calories} kcal</div>`;

		const controls = document.createElement("div");
		controls.className = "calories-selected-qty";

		const qty = document.createElement("input");
		qty.type = "number";
		qty.min = "0.25";
		qty.step = "0.25";
		qty.value = String(item.quantity);
		qty.addEventListener("change", () => {
			const v = Number(qty.value);
			const safe = Number.isFinite(v) && v > 0 ? Math.round(v * 4) / 4 : 0.25;
			item.quantity = safe;
			qty.value = String(safe);
			onUpdate?.();
		});

		const removeBtn = document.createElement("button");
		removeBtn.type = "button";
		removeBtn.className = "btn btn-secondary";
		removeBtn.textContent = "Remove";
		removeBtn.addEventListener("click", () => onRemove?.());

		controls.appendChild(qty);
		controls.appendChild(removeBtn);

		row.appendChild(left);
		row.appendChild(controls);
		return row;
	},
	onSelectionChange: (selected) => {
		updateTotals([...selected.values()]);
	},
});

updateTotals(picker.getSelected());

autoDismissToasts({
	selector: ".toast",
	delayMs: 3000,
	errorDelayMs: 4500,
	fadeMs: 250,
	removeQueryParams: ["notice", "error"],
});

enableSwipeToDelete({
	rowSelector: ".calories-log-row",
	itemSelector: ".swipe-delete-item",
});

/**
 * Submits the currently selected foods to the server and redirects.
 */
submitBtn?.addEventListener("click", async () => {
	const selected = picker.getSelected();
	if (selected.length === 0) {
		return;
	}

	submitBtn.disabled = true;
	try {
		const items = selected.map((x) => ({
			foodId: x.id,
			quantity: x.quantity,
		}));
		const res = await fetch("/calories/log", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify({ items }),
		});
		if (!res.ok) {
			submitBtn.disabled = false;
			return;
		}
		window.location.href = "/calories?notice=Added%20to%20your%20log";
	} catch {
		submitBtn.disabled = false;
	}
});
