/*
  Purpose:
  - Client-side confirmation modal.
  - Provides a consistent UI alternative to `window.confirm()`.
*/

let modal = null;
let titleEl = null;
let textEl = null;
let cancelBtn = null;
let confirmBtn = null;
let resolvePending = null;

/**
 * Lazily creates the modal DOM and wires event handlers.
 */
function ensureModal() {
	if (modal) {
		return;
	}

	modal = document.createElement("div");
	modal.id = "confirmActionModal";
	modal.className = "modal-overlay";
	modal.hidden = true;

	const dialog = document.createElement("div");
	dialog.className = "modal-dialog";
	dialog.setAttribute("role", "dialog");

	titleEl = document.createElement("h3");
	titleEl.id = "confirmActionTitle";
	titleEl.className = "modal-title";
	titleEl.textContent = "Confirm";

	textEl = document.createElement("p");
	textEl.className = "modal-text";
	textEl.textContent = "Are you sure?";

	const actions = document.createElement("div");
	actions.className = "modal-actions";

	cancelBtn = document.createElement("button");
	cancelBtn.type = "button";
	cancelBtn.className = "btn btn-secondary";
	cancelBtn.textContent = "Cancel";

	confirmBtn = document.createElement("button");
	confirmBtn.type = "button";
	confirmBtn.className = "btn btn-danger";
	confirmBtn.textContent = "Confirm";

	actions.appendChild(cancelBtn);
	actions.appendChild(confirmBtn);

	dialog.appendChild(titleEl);
	dialog.appendChild(textEl);
	dialog.appendChild(actions);
	modal.appendChild(dialog);
	document.body.appendChild(modal);

	/**
	 * Closes the modal and resolves the pending promise.
	 */
	function close(result) {
		if (!modal) {
			return;
		}
		modal.hidden = true;
		const r = resolvePending;
		resolvePending = null;
		r?.(result);
	}

	cancelBtn.addEventListener("click", () => close(false));
	confirmBtn.addEventListener("click", () => close(true));

	modal.addEventListener("click", (e) => {
		if (e.target === modal) {
			close(false);
		}
	});

	window.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && modal && !modal.hidden) {
			close(false);
		}
	});
}

/**
 * Opens a confirmation modal and resolves with `true` (confirm) or `false` (cancel).
 *
 * If another confirmation is already open, this resolves to `false`.
 */
export function confirmAction({
	title = "Confirm",
	message = "Are you sure?",
	confirmText = "Confirm",
	cancelText = "Cancel",
} = {}) {
	ensureModal();
	if (!modal || !titleEl || !textEl || !cancelBtn || !confirmBtn) {
		return Promise.resolve(false);
	}

	if (resolvePending) {
		return Promise.resolve(false);
	}

	titleEl.textContent = title;
	textEl.textContent = message;
	cancelBtn.textContent = cancelText;
	confirmBtn.textContent = confirmText;

	modal.hidden = false;
	confirmBtn.focus();

	return new Promise((resolve) => {
		resolvePending = resolve;
	});
}
