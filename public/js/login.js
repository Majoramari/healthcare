/*
  Purpose:
  - Client-side enhancements for the login page.
  - Auto-dismisses server-rendered toasts and performs basic form validation.
*/

import { autoDismissToasts, pushToast } from "./lib/toast.js";

const form = document.getElementById("loginForm");

autoDismissToasts({
	selector: ".toast",
	delayMs: 3000,
	errorDelayMs: 4500,
	fadeMs: 250,
	removeQueryParams: ["notice", "error"],
});

if (form) {
	/**
	 * Displays an error toast.
	 */
	function showToast(message) {
		pushToast({ message, variant: "error" });
	}

	/**
	 * Validates the login form.
	 */
	function validateLogin() {
		const email = form.querySelector('input[name="email"]');
		const password = form.querySelector('input[name="password"]');

		if (!email || !password) {
			return true;
		}

		if (!email.value.trim() || !email.checkValidity()) {
			showToast("Please enter a valid email address");
			email.focus();
			return false;
		}

		if (!String(password.value ?? "").trim()) {
			showToast("Please enter your password");
			password.focus();
			return false;
		}

		return true;
	}

	/**
	 * Prevents submit when validation fails.
	 */
	form.addEventListener("submit", (evt) => {
		if (!validateLogin()) {
			evt.preventDefault();
		}
	});
}
