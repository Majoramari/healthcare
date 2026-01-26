/*
  Purpose:
  - Client-side typeahead + (multi)select widget.
  - Provides debounced searching, keyboard navigation, selection rendering, and clear/submit button state.
*/

/**
 * Creates a typeahead multi-select controller.
 *
 * The caller provides:
 * - DOM elements (input, suggestions container, selected list container)
 * - async `fetchItems` implementation
 * - functions to identify (`getKey`) and render items
 */
export function createTypeaheadMultiSelect({
	input,
	suggestionsEl,
	selectedListEl,
	emptyEl,
	submitBtn,
	clearBtn,
	suggestionClassName = "typeahead-suggestion",
	maxSelected = null,
	queryMinLength = 1,
	debounceMs = 150,
	fetchItems,
	getKey,
	prepareItem,
	renderSuggestion,
	renderSelectedItem,
	onSelectionChange,
}) {
	const selected = new Map();
	let lastController = null;
	let debounceTimer = null;
	let lastSuggestedItems = [];
	let activeIndex = -1;

	/**
	 * Hides the suggestions dropdown and clears suggestion state.
	 */
	function hideSuggestions() {
		if (!suggestionsEl) {
			return;
		}
		lastSuggestedItems = [];
		activeIndex = -1;
		suggestionsEl.hidden = true;
		suggestionsEl.innerHTML = "";
	}

	/**
	 * Updates the currently highlighted suggestion.
	 */
	function setActiveIndex(nextIndex) {
		if (!suggestionsEl) {
			return;
		}
		const items = suggestionsEl.querySelectorAll("button");
		for (const el of items) {
			el.classList.remove("is-active");
		}

		if (!items.length) {
			activeIndex = -1;
			return;
		}

		activeIndex = Math.max(0, Math.min(nextIndex, items.length - 1));
		const activeEl = items[activeIndex];
		activeEl?.classList.add("is-active");
		activeEl?.scrollIntoView({ block: "nearest" });
	}

	/**
	 * Updates submit/clear button and empty-state UI based on selection state.
	 */
	function updateButtons() {
		const hasItems = selected.size > 0;
		if (submitBtn) {
			submitBtn.disabled = !hasItems;
		}
		if (clearBtn) {
			clearBtn.disabled = !hasItems;
		}
		if (emptyEl) {
			emptyEl.hidden = hasItems;
		}
	}

	/**
	 * Emits selection change to the consumer.
	 */
	function emitChange() {
		updateButtons();
		onSelectionChange?.(selected);
	}

	/**
	 * Renders the currently selected items list.
	 */
	function renderSelected() {
		if (!selectedListEl) {
			return;
		}

		selectedListEl.innerHTML = "";
		for (const item of selected.values()) {
			const node = renderSelectedItem?.(item, {
				onRemove: () => {
					selected.delete(getKey(item));
					renderSelected();
					emitChange();
				},
				onUpdate: () => {
					emitChange();
				},
			});
			if (node) {
				selectedListEl.appendChild(node);
			}
		}

		if (emptyEl) {
			emptyEl.hidden = selected.size > 0;
			if (!emptyEl.hidden) {
				selectedListEl.appendChild(emptyEl);
			}
		}
	}

	/**
	 * Adds an item to the selection.
	 *
	 * Respects `maxSelected` when configured.
	 */
	function addItem(item) {
		const key = getKey(item);
		if (!key) {
			return;
		}
		if (typeof maxSelected === "number" && maxSelected > 0) {
			if (!selected.has(key) && selected.size >= maxSelected) {
				selected.clear();
			}
		}
		const existing = selected.get(key);
		const next = prepareItem ? prepareItem(item, existing) : item;
		if (!existing) {
			selected.set(key, next);
		}
		if (input) {
			input.value = "";
			input.focus();
		}
		hideSuggestions();
		renderSelected();
		emitChange();
	}

	/**
	 * Fetches suggestions for a query, aborting any in-flight request.
	 *
	 * @param {string} q
	 * @returns {Promise<any[]>}
	 */
	async function doFetch(q) {
		if (!fetchItems) {
			return [];
		}
		if (lastController) {
			lastController.abort();
		}
		lastController = new AbortController();
		return await fetchItems(q, { signal: lastController.signal });
	}

	/**
	 * Renders the suggestions dropdown.
	 *
	 * @param {any[]} items
	 */
	function renderSuggestions(items) {
		if (!suggestionsEl) {
			return;
		}
		suggestionsEl.innerHTML = "";
		lastSuggestedItems = items;
		activeIndex = -1;

		if (!items.length) {
			suggestionsEl.hidden = true;
			return;
		}

		for (const item of items) {
			const idx = suggestionsEl.childElementCount;
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = suggestionClassName;
			btn.innerHTML = renderSuggestion ? renderSuggestion(item) : String(item);
			btn.addEventListener("click", () => addItem(item));
			btn.addEventListener("mouseenter", () => {
				setActiveIndex(idx);
			});
			suggestionsEl.appendChild(btn);
		}

		suggestionsEl.hidden = false;
	}

	input?.addEventListener("input", () => {
		const q = String(input.value ?? "").trim();
		if (debounceTimer) {
			clearTimeout(debounceTimer);
		}
		if (q.length < queryMinLength) {
			hideSuggestions();
			return;
		}

		debounceTimer = setTimeout(async () => {
			try {
				const items = await doFetch(q);
				renderSuggestions(items);
			} catch {
				hideSuggestions();
			}
		}, debounceMs);
	});

	input?.addEventListener("keydown", (e) => {
		if (!suggestionsEl || suggestionsEl.hidden) {
			if (e.key === "Escape") {
				hideSuggestions();
			}
			return;
		}

		if (e.key === "Escape") {
			hideSuggestions();
			return;
		}

		if (e.key === "ArrowDown") {
			e.preventDefault();
			setActiveIndex(activeIndex < 0 ? 0 : activeIndex + 1);
			return;
		}

		if (e.key === "ArrowUp") {
			e.preventDefault();
			setActiveIndex(activeIndex < 0 ? 0 : activeIndex - 1);
			return;
		}

		if (e.key === "Enter") {
			if (activeIndex >= 0 && activeIndex < lastSuggestedItems.length) {
				e.preventDefault();
				addItem(lastSuggestedItems[activeIndex]);
			}
		}
	});

	document.addEventListener("click", (e) => {
		if (!suggestionsEl || !input) {
			return;
		}
		const target = e.target;
		if (!(target instanceof Node)) {
			return;
		}
		if (target === input || suggestionsEl.contains(target)) {
			return;
		}
		hideSuggestions();
	});

	clearBtn?.addEventListener("click", () => {
		selected.clear();
		renderSelected();
		emitChange();
	});

	updateButtons();

	return {
		addItem,
		clear: () => {
			selected.clear();
			renderSelected();
			emitChange();
		},
		getSelected: () => [...selected.values()],
		renderSelected,
	};
}
