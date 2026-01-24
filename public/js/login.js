const form = document.getElementById("loginForm");
const toast = document.getElementById("loginToast");

if (form && toast) {
	function showToast(message) {
		toast.textContent = String(message ?? "");
		toast.hidden = false;
		window.clearTimeout(toast.__hideTimer);
		toast.__hideTimer = window.setTimeout(() => {
			toast.hidden = true;
		}, 3500);
	}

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

	form.addEventListener("submit", (evt) => {
		toast.hidden = true;
		if (!validateLogin()) {
			evt.preventDefault();
		}
	});
}
