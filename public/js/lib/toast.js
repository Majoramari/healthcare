/*
  Purpose:
  - Client-side toast notification helpers.
  - Supports auto-dismiss behavior and optionally floating toasts in a corner stack.
*/

/**
 * Ensures a floating toast stack container exists.
 *
 * Optionally adjusts bottom offset when a footer overlaps the viewport.
 */
function ensureNoticeStack({ footerSelector = "footer" } = {}) {
	if (typeof document === "undefined") {
		return null;
	}

	let stack = document.querySelector("#noticeStack");
	if (!stack) {
		stack = document.createElement("div");
		stack.id = "noticeStack";
		stack.className = "notice-stack";
		document.body.appendChild(stack);
	}

	const footer = document.querySelector(footerSelector);
	if (footer && !stack.dataset.footerAware) {
		stack.dataset.footerAware = "true";

		const computed = window.getComputedStyle(stack);
		const baseBottom = Number.parseFloat(computed.bottom || "0") || 0;
		const extraGap = 12;

		const updateBottom = () => {
			const rect = footer.getBoundingClientRect();
			const overlap = Math.max(0, window.innerHeight - rect.top);
			stack.style.bottom = `${baseBottom + overlap + extraGap}px`;
		};

		updateBottom();
		window.addEventListener("resize", updateBottom, { passive: true });
		window.addEventListener("scroll", updateBottom, { passive: true });
	}

	return stack;
}

/**
 * Automatically hides and removes toast elements after a delay.
 */
export function autoDismissToasts({
	root = document,
	selector = ".toast[data-autodismiss='true']",
	delayMs = 3000,
	errorDelayMs = 4500,
	fadeMs = 250,
	removeQueryParams = [],
	floatToCorner = true,
	skipHidden = true,
	footerSelector = "footer",
} = {}) {
	const toasts = [...root.querySelectorAll(selector)].filter((t) =>
		skipHidden ? !t.hidden : true,
	);
	if (!toasts.length) {
		return;
	}

	const stack = floatToCorner ? ensureNoticeStack({ footerSelector }) : null;

	if (removeQueryParams.length && typeof window !== "undefined") {
		try {
			const url = new URL(window.location.href);
			let changed = false;
			for (const key of removeQueryParams) {
				if (url.searchParams.has(key)) {
					url.searchParams.delete(key);
					changed = true;
				}
			}
			if (changed) {
				window.history.replaceState({}, "", url.toString());
			}
		} catch {
			// ignore
		}
	}

	for (const toast of toasts) {
		if (stack && toast.parentElement !== stack) {
			toast.classList.add("toast--floating");
			stack.appendChild(toast);
		}

		const perToastDelay = toast.classList.contains("toast--error")
			? errorDelayMs
			: delayMs;
		const delayAttr = toast.getAttribute("data-delay-ms");
		const delayOverride = delayAttr ? Number(delayAttr) : NaN;
		const finalDelay = Number.isFinite(delayOverride)
			? delayOverride
			: perToastDelay;
		toast.style.setProperty("--toast-duration", `${finalDelay}ms`);

		setTimeout(() => {
			toast.classList.add("is-hiding");
			setTimeout(() => {
				toast.remove();
			}, fadeMs);
		}, finalDelay);
	}
}

/**
 * Creates and shows a floating toast.
 */
export function pushToast({
	message,
	variant = "info",
	delayMs = 3000,
	errorDelayMs = 4500,
	fadeMs = 250,
} = {}) {
	if (typeof document === "undefined") {
		return;
	}
	const text = String(message ?? "").trim();
	if (!text) {
		return;
	}

	const toast = document.createElement("div");
	toast.className = variant === "error" ? "toast toast--error" : "toast";
	toast.textContent = text;
	toast.setAttribute("role", "status");
	toast.setAttribute(
		"data-delay-ms",
		String(variant === "error" ? errorDelayMs : delayMs),
	);

	autoDismissToasts({
		root: document,
		selector: ".toast[data-autodismiss='true']",
		delayMs,
		errorDelayMs,
		fadeMs,
		floatToCorner: true,
	});

	const stack = ensureNoticeStack({ footerSelector: "footer" });
	if (!stack) {
		return;
	}
	toast.classList.add("toast--floating");
	stack.appendChild(toast);

	autoDismissToasts({
		root: stack,
		selector: ".toast",
		delayMs,
		errorDelayMs,
		fadeMs,
		floatToCorner: false,
		removeQueryParams: [],
		skipHidden: true,
	});
}
