/*
  Purpose:
  - Client-side enhancements for admin pages.
  - Auto-dismisses toasts and adds a confirmation modal for forms marked with `data-confirm`.
*/

import { confirmAction } from "./lib/confirmModal.js";
import { autoDismissToasts } from "./lib/toast.js";

autoDismissToasts({
	selector: ".toast",
	delayMs: 3000,
	errorDelayMs: 4500,
	fadeMs: 250,
	removeQueryParams: ["notice", "error"],
});

/**
 * Wires confirmation prompts for potentially destructive actions.
 */
for (const form of document.querySelectorAll("form[data-confirm]")) {
	form.addEventListener("submit", async (event) => {
		const msg = form.getAttribute("data-confirm");
		if (!msg) {
			return;
		}

		event.preventDefault();

		const submitButton = form.querySelector("button[type='submit']");
		const isDanger = submitButton?.classList.contains("btn-danger");
		const submitButtonText = submitButton?.textContent?.trim();
		const ok = await confirmAction({
			title: "Confirm action",
			message: msg,
			confirmText: submitButtonText || (isDanger ? "Delete" : "Confirm"),
			cancelText: "Cancel",
		});

		if (ok) {
			form.submit();
		}
	});
}
