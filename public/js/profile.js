const modal = document.getElementById("deleteAccountModal");
const openBtn = document.getElementById("openDeleteAccountModal");
const cancelBtn = document.getElementById("cancelDeleteAccount");
const confirmBtn = document.getElementById("confirmDeleteAccount");
const form = document.getElementById("deleteAccountForm");

function openModal() {
	if (!modal) {
		return;
	}
	modal.hidden = false;
	confirmBtn?.focus();
}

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

modal?.addEventListener("click", (e) => {
	if (e.target === modal) {
		closeModal();
	}
});

window.addEventListener("keydown", (e) => {
	if (e.key === "Escape" && modal && !modal.hidden) {
		closeModal();
	}
});
