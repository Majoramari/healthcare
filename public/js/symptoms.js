/*
  Purpose:
  - Client-side logic for the symptoms page.
  - Provides symptom search + multi-select UI, calls disease suggestions API, and allows saving results to profile.
*/

import { autoDismissToasts } from "./lib/toast.js";
import { createTypeaheadMultiSelect } from "./lib/typeaheadMultiSelect.js";

const input = document.getElementById("symptomSearch");
const suggestionsEl = document.getElementById("symptomSuggestions");
const selectedListEl = document.getElementById("symptomSelectedList");
const emptyEl = document.getElementById("symptomEmpty");

const analyzeBtn = document.getElementById("symptomAnalyze");
const clearBtn = document.getElementById("symptomClear");

const resultsCard = document.getElementById("diseaseResultsCard");
const resultsEl = document.getElementById("diseaseResults");

/**
 * Fetches autocomplete suggestions for symptoms.
 */
async function fetchSymptoms(q, { signal }) {
	const res = await fetch(`/api/symptoms?q=${encodeURIComponent(q)}`, {
		cache: "no-store",
		signal,
		headers: { Accept: "application/json" },
	});
	if (!res.ok) {
		return [];
	}
	const data = await res.json();
	return Array.isArray(data?.symptoms) ? data.symptoms : [];
}

/**
 * Renders a selected symptom item row.
 */
function renderSelectedSymptom(item, { onRemove }) {
	const row = document.createElement("div");
	row.className = "multiselect-item";

	const left = document.createElement("div");
	left.innerHTML = `<strong>${item.name}</strong>`;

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
	submitBtn: analyzeBtn,
	clearBtn,
	fetchItems: fetchSymptoms,
	getKey: (item) => (typeof item?.id === "string" ? item.id : null),
	prepareItem: (item) => ({ id: item.id, name: String(item.name ?? "") }),
	suggestionClassName: "typeahead-suggestion",
	renderSuggestion: (s) => `<div><strong>${s.name}</strong></div>`,
	renderSelectedItem: renderSelectedSymptom,
	onSelectionChange: () => {
		if (resultsCard) {
			resultsCard.hidden = true;
		}
		if (resultsEl) {
			resultsEl.innerHTML = "";
		}
	},
});

autoDismissToasts({
	selector: ".toast",
	delayMs: 3000,
	errorDelayMs: 4500,
	fadeMs: 250,
	removeQueryParams: ["notice", "error"],
});

/**
 * Calls the API to compute disease suggestions for the selected symptoms.
 */
async function analyze() {
	const selected = picker.getSelected();
	if (!selected.length) {
		return;
	}

	analyzeBtn.disabled = true;
	try {
		const symptomIds = selected.map((s) => s.id);
		const res = await fetch("/api/disease-suggestions", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify({ symptomIds }),
		});
		if (!res.ok) {
			analyzeBtn.disabled = false;
			return;
		}
		const data = await res.json();
		const diseases = Array.isArray(data?.diseases) ? data.diseases : [];

		renderDiseaseResults(diseases, selected);
	} catch {
		// ignore, Here we should handler errors, but we don't need to.
	} finally {
		analyzeBtn.disabled = false;
	}
}

/**
 * Renders disease suggestions and wires "Add to profile" buttons.
 */
function renderDiseaseResults(diseases, selectedSymptoms) {
	if (!resultsCard || !resultsEl) {
		return;
	}

	resultsEl.innerHTML = "";
	resultsCard.hidden = false;

	if (!diseases.length) {
		resultsEl.innerHTML = `<p class="muted">No results found. Try adding more symptoms.</p>`;
		return;
	}

	for (const d of diseases) {
		const row = document.createElement("div");
		row.className = "calories-log-item";

		const left = document.createElement("div");
		left.innerHTML = `<strong>${d.diseaseName}</strong><div class="muted">Matched symptoms: ${d.matchedSymptoms}</div>`;

		const prob = document.createElement("div");
		prob.innerHTML = `<strong>${d.probability}</strong>%`;

		const btnWrap = document.createElement("div");
		const addBtn = document.createElement("button");
		addBtn.type = "button";
		addBtn.className = "btn btn-primary";
		addBtn.textContent = "Add to profile";
		addBtn.addEventListener("click", async () => {
			addBtn.disabled = true;
			try {
				const res = await fetch("/api/disease-records", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Accept: "application/json",
					},
					body: JSON.stringify({
						diseaseName: d.diseaseName,
						probability: d.probability,
						symptoms: selectedSymptoms.map((s) => s.name),
					}),
				});
				if (!res.ok) {
					addBtn.disabled = false;
					return;
				}
				window.location.href = "/profile";
			} catch {
				addBtn.disabled = false;
			}
		});

		btnWrap.appendChild(addBtn);

		row.appendChild(left);
		row.appendChild(prob);
		row.appendChild(btnWrap);
		resultsEl.appendChild(row);
	}
}

analyzeBtn?.addEventListener("click", analyze);
