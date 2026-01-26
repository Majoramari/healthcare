/*
  Purpose:
  - Client-side enhancements for the signup page.
  - Implements a two-step signup form with client-side validation and email availability check.
  - Auto-dismisses server-rendered toasts.
*/

import { autoDismissToasts, pushToast } from "./lib/toast.js";

const form = document.getElementById("signupForm");
const stepAccount = document.getElementById("signupStepAccount");
const stepProfile = document.getElementById("signupStepProfile");
const nextBtn = document.getElementById("nextStepButton");
const prevBtn = document.getElementById("previousStepButton");

autoDismissToasts({
	selector: ".toast",
	delayMs: 3000,
	errorDelayMs: 4500,
	fadeMs: 250,
	removeQueryParams: ["notice", "error"],
});

if (form && stepAccount && stepProfile && nextBtn && prevBtn) {
	/**
	 * Displays an error toast.
	 */
	function showToast(message) {
		pushToast({ message, variant: "error" });
	}

	/**
	 * Locks the overall form height to the max height of any step.
	 *
	 * This prevents layout jump when toggling steps.
	 */
	function lockFormHeight() {
		/**
		 * Measures a step's rendered height by cloning it off-screen.
		 */
		function measureStep(stepEl) {
			const clone = stepEl.cloneNode(true);
			clone.removeAttribute("id");
			clone.classList.add("is-active");
			clone.style.display = "block";
			clone.style.position = "absolute";
			clone.style.visibility = "hidden";
			clone.style.pointerEvents = "none";
			clone.style.inset = "0 auto auto 0";
			clone.style.width = `${form.clientWidth}px`;

			for (const el of clone.querySelectorAll("[id]")) {
				el.removeAttribute("id");
			}

			form.appendChild(clone);
			const height = clone.offsetHeight;
			clone.remove();
			return height;
		}

		const accountH = measureStep(stepAccount);
		const profileH = measureStep(stepProfile);
		const maxH = Math.max(accountH, profileH);
		if (maxH > 0) {
			form.style.minHeight = `${maxH}px`;
		}
	}

	/**
	 * Switches between the account and profile steps.
	 */
	function setActiveStep(name) {
		const isAccount = name === "account";
		stepAccount.classList.toggle("is-active", isAccount);
		stepProfile.classList.toggle("is-active", !isAccount);
	}

	requestAnimationFrame(() => {
		lockFormHeight();
	});

	/**
	 * Re-measures layout after assets load.
	 */
	window.addEventListener("load", () => {
		lockFormHeight();
	});

	/**
	 * Keeps min-height correct on window resize.
	 */
	window.addEventListener("resize", () => {
		lockFormHeight();
	});

	/**
	 * Validates the first step (account credentials + legal acceptance).
	 */
	function validateAccount() {
		const email = stepAccount.querySelector('input[name="email"]');
		const password = stepAccount.querySelector('input[name="password"]');
		const confirm = stepAccount.querySelector('input[name="confirmPassword"]');
		const terms = stepAccount.querySelector('input[name="acceptTerms"]');
		const privacy = stepAccount.querySelector('input[name="acceptPrivacy"]');

		if (!email || !password || !confirm || !terms || !privacy) {
			return true;
		}

		if (!email.value.trim() || !email.checkValidity()) {
			showToast("Please enter a valid email address");
			email.focus();
			return false;
		}

		const pw = String(password.value ?? "");
		if (pw.length < 8) {
			showToast("Password must be at least 8 characters");
			password.focus();
			return false;
		}
		if (pw.length > 32) {
			showToast("Password must be at most 32 characters");
			password.focus();
			return false;
		}
		if (/\s/.test(pw)) {
			showToast("Password must not contain spaces");
			password.focus();
			return false;
		}
		if (!/[A-Z]/.test(pw)) {
			showToast("Password must include uppercase letters");
			password.focus();
			return false;
		}
		if (!/[a-z]/.test(pw)) {
			showToast("Password must include lowercase letters");
			password.focus();
			return false;
		}
		if (!/[0-9]/.test(pw)) {
			showToast("Password must include numbers");
			password.focus();
			return false;
		}
		if (!/[^A-Za-z0-9]/.test(pw)) {
			showToast("Password must include special characters");
			password.focus();
			return false;
		}
		if (/(.)\1\1/.test(pw)) {
			showToast("Password cannot contain three repeating characters");
			password.focus();
			return false;
		}
		if (confirm.value !== password.value) {
			showToast("Passwords do not match");
			confirm.focus();
			return false;
		}
		if (!terms.checked) {
			showToast("Please accept the Terms of Service");
			terms.focus();
			return false;
		}
		if (!privacy.checked) {
			showToast("Please accept the Privacy Policy");
			privacy.focus();
			return false;
		}

		return true;
	}

	/**
	 * Calls the server to check whether the email is available.
	 */
	async function validateEmailAvailable() {
		const email = stepAccount.querySelector('input[name="email"]');
		if (!email) {
			return true;
		}

		const emailText = String(email.value ?? "").trim();
		if (!emailText) {
			return true;
		}

		try {
			const resp = await fetch(
				`/auth/check-email?email=${encodeURIComponent(emailText)}`,
			);
			if (!resp.ok) {
				return true;
			}
			const data = await resp.json();
			if (data && data.available === false) {
				showToast("Email is already in use");
				return false;
			}
		} catch (_err) {
			return true;
		}

		return true;
	}

	/**
	 * Advances to the profile step if account validation passes.
	 */
	nextBtn.addEventListener("click", async () => {
		if (!validateAccount()) {
			return;
		}
		if (!(await validateEmailAvailable())) {
			return;
		}

		setActiveStep("profile");
		const firstProfileInput = stepProfile.querySelector(
			"input, select, textarea",
		);
		if (firstProfileInput) {
			firstProfileInput.focus();
		}
	});

	/**
	 * Navigates back to the account step.
	 */
	prevBtn.addEventListener("click", () => {
		setActiveStep("account");
		const firstAccountInput = stepAccount.querySelector(
			"input, select, textarea",
		);
		if (firstAccountInput) {
			firstAccountInput.focus();
		}
	});

	/**
	 * Prevents submitting from the account step; moves to profile step instead.
	 */
	form.addEventListener("submit", async (event) => {
		const isSubmittingFromAccount = stepAccount.classList.contains("is-active");
		if (!isSubmittingFromAccount) {
			return;
		}

		event.preventDefault();
		if (!validateAccount()) {
			return;
		}
		if (!(await validateEmailAvailable())) {
			return;
		}

		setActiveStep("profile");
	});
}
