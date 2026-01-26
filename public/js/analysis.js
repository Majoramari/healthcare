/*
  Purpose:
  - Client-side logic for the medical analysis page.
  - Provides test search + single-select UI, checks values against reference ranges, and saves records to the profile.
*/

import { enableSwipeToDelete } from "./lib/swipeToDelete.js";
import { autoDismissToasts } from "./lib/toast.js";
import { createTypeaheadMultiSelect } from "./lib/typeaheadMultiSelect.js";

const input = document.getElementById("analysisTestSearch");
const suggestionsEl = document.getElementById("analysisTestSuggestions");
const selectedListEl = document.getElementById("analysisTestSelectedList");
const emptyEl = document.getElementById("analysisTestEmpty");

const valueInput = document.getElementById("analysisValue");
const checkBtn = document.getElementById("analysisCheck");
const addBtn = document.getElementById("analysisAdd");

const resultEl = document.getElementById("analysisResult");

let lastCheck = null;

/**
 * Shows a result panel.
 */
function setResult(html) {
	if (!resultEl) {
		return;
	}
	resultEl.innerHTML = html;
	resultEl.hidden = false;
}

/**
 * Clears the current result and disables the "add" button.
 */
function clearResult() {
	lastCheck = null;
	if (resultEl) {
		resultEl.hidden = true;
		resultEl.innerHTML = "";
	}
	if (addBtn) {
		addBtn.disabled = true;
	}
}

/**
 * Gets the currently selected test (single-select).
 */
function getSelectedTest() {
	return picker.getSelected()[0] ?? null;
}

/**
 * Returns whether a check request can be made.
 */
function canCheck() {
	const test = getSelectedTest();
	const value = Number(valueInput?.value);
	return !!test && Number.isFinite(value);
}

/**
 * Updates the "check" button enabled state.
 */
function updateButtons() {
	if (checkBtn) {
		checkBtn.disabled = !canCheck();
	}
}

/**
 * Fetches autocomplete suggestions for medical tests.
 */
async function fetchTests(q, { signal }) {
	const res = await fetch(`/api/medical-tests?q=${encodeURIComponent(q)}`, {
		cache: "no-store",
		signal,
		headers: { Accept: "application/json" },
	});
	if (!res.ok) {
		return [];
	}
	const data = await res.json();
	return Array.isArray(data?.tests) ? data.tests : [];
}

/**
 * Renders the single selected test item row.
 */
function renderSelectedTest(item, { onRemove }) {
	const row = document.createElement("div");
	row.className = "multiselect-item";

	const left = document.createElement("div");
	left.innerHTML = `<strong>${item.name}</strong><div class="muted">Range: ${item.low} – ${item.high} ${item.unit}</div>`;

	const controls = document.createElement("div");
	controls.className = "multiselect-item-controls";

	const removeBtn = document.createElement("button");
	removeBtn.type = "button";
	removeBtn.className = "btn btn-secondary";
	removeBtn.textContent = "Remove";
	removeBtn.addEventListener("click", () => onRemove?.());

	controls.appendChild(removeBtn);
	row.appendChild(left);
	row.appendChild(controls);
	return row;
}

const picker = createTypeaheadMultiSelect({
	input,
	suggestionsEl,
	selectedListEl,
	emptyEl,
	fetchItems: fetchTests,
	getKey: (item) => (typeof item?.id === "string" ? item.id : null),
	prepareItem: (t) => ({
		id: t.id,
		name: String(t.name ?? ""),
		unit: String(t.unit ?? ""),
		low: Number(t.low),
		high: Number(t.high),
	}),
	suggestionClassName: "typeahead-suggestion",
	maxSelected: 1,
	renderSuggestion: (t) =>
		`<div><strong>${t.name}</strong></div><div class="muted">${t.low} – ${t.high} ${t.unit}</div>`,
	renderSelectedItem: renderSelectedTest,
	onSelectionChange: () => {
		clearResult();
		updateButtons();
	},
});

valueInput?.addEventListener("input", () => {
	clearResult();
	updateButtons();
});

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

checkBtn?.addEventListener("click", async () => {
	if (!canCheck()) {
		return;
	}
	const test = getSelectedTest();
	const value = Number(valueInput?.value);

	checkBtn.disabled = true;
	try {
		const res = await fetch("/api/medical-tests/check", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify({ testId: test.id, value }),
		});
		if (!res.ok) {
			checkBtn.disabled = false;
			return;
		}
		const data = await res.json();
		lastCheck = data;

		const status = String(data.status ?? "");
		const badgeClass = `badge--${status.toLowerCase()}`;
		setResult(
			`<div class="analysis-result-inner">
				<div><strong>Status:</strong> <span class="badge ${badgeClass}">${status}</span></div>
				<div class="muted">Good range: ${data.range.low} – ${data.range.high} ${data.range.unit}</div>
			</div>`,
		);

		if (addBtn) {
			addBtn.disabled = false;
		}
	} catch {
		// ignore
	} finally {
		checkBtn.disabled = !canCheck();
	}
});

/**
 * Saves the last checked result to the user's profile.
 */
addBtn?.addEventListener("click", async () => {
	if (!lastCheck) {
		return;
	}
	const test = lastCheck.test;
	const value = Number(lastCheck.value);
	if (!test || !Number.isFinite(value)) {
		return;
	}

	addBtn.disabled = true;
	try {
		const res = await fetch("/api/medical-test-records", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify({ testId: test.id, value }),
		});
		if (!res.ok) {
			addBtn.disabled = false;
			return;
		}
		window.location.href = "/analysis?notice=Added%20to%20profile";
	} catch {
		addBtn.disabled = false;
	}
});

updateButtons();
