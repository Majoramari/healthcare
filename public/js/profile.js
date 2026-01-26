/*
  Purpose:
  - Client-side enhancements for the profile page.
  - Enables swipe-to-delete UI for log rows and provides a modal for account deletion.
*/

import { enableSwipeToDelete } from "./lib/swipeToDelete.js";

const modal = document.getElementById("deleteAccountModal");
const openBtn = document.getElementById("openDeleteAccountModal");
const cancelBtn = document.getElementById("cancelDeleteAccount");
const confirmBtn = document.getElementById("confirmDeleteAccount");
const form = document.getElementById("deleteAccountForm");

enableSwipeToDelete({
	rowSelector: ".calories-log-row",
	itemSelector: ".swipe-delete-item",
});

/**
 * Opens the account deletion modal.
 */
function openModal() {
	if (!modal) {
		return;
	}
	modal.hidden = false;
	confirmBtn?.focus();
}

/**
 * Closes the account deletion modal.
 */
function closeModal() {
	if (!modal) {
		return;
	}
	modal.hidden = true;
	openBtn?.focus();
}

openBtn?.addEventListener("click", openModal);
cancelBtn?.addEventListener("click", closeModal);

confirmBtn?.addEventListener("click", () => {
	if (!form) {
		return;
	}
	form.submit();
});

/**
 * Closes the modal when the user clicks outside the dialog.
 */
modal?.addEventListener("click", (e) => {
	if (e.target === modal) {
		closeModal();
	}
});

/**
 * Closes the modal on Escape.
 */
window.addEventListener("keydown", (e) => {
	if (e.key === "Escape" && modal && !modal.hidden) {
		closeModal();
	}
});
