/*
  Purpose:
  - Enables swipe-to-delete interactions for list rows.
  - Designed for touch devices via Pointer Events, with graceful behavior on desktop.
*/

/**
 * Enables swipe-to-delete for matching rows.
 *
 * The row element should have:
 * - `data-delete-url` pointing to a DELETE endpoint.
 */
export function enableSwipeToDelete({
	rowSelector = ".calories-log-row",
	itemSelector = ".swipe-delete-item",
	thresholdPx = 140,
} = {}) {
	const rows = [...document.querySelectorAll(rowSelector)];
	if (!rows.length) {
		return;
	}

	for (const row of rows) {
		const item = row.querySelector(itemSelector);
		if (!item) {
			continue;
		}

		let startX = 0;
		let startY = 0;
		let dx = 0;
		let dragging = false;
		let pointerId = null;

		/**
		 * Applies a translateX transform to the swipe item.
		 */
		function setTranslate(x) {
			item.style.transform = `translateX(${x}px)`;
		}

		/**
		 * Resets swipe state and animations.
		 */
		function reset() {
			dx = 0;
			dragging = false;
			pointerId = null;
			row.classList.remove("is-swiping");
			item.classList.remove("is-swiping");
			item.style.transition = "transform 180ms ease";
			setTranslate(0);
			setTimeout(() => {
				item.style.transition = "";
			}, 200);
		}

		/**
		 * Executes the delete request and animates row removal.
		 */
		async function commitDelete() {
			const deleteUrl = row.getAttribute("data-delete-url");
			if (!deleteUrl) {
				reset();
				return;
			}

			row.classList.remove("is-swiping");
			row.classList.add("is-removing");
			item.style.transition = "transform 180ms ease";
			setTranslate(-window.innerWidth);

			try {
				const res = await fetch(deleteUrl, {
					method: "DELETE",
					headers: { Accept: "application/json" },
				});
				if (!res.ok) {
					row.classList.remove("is-removing");
					reset();
					return;
				}
				row.style.transition =
					"max-height 220ms ease, margin 220ms ease, opacity 220ms ease";
				row.style.maxHeight = `${row.offsetHeight}px`;
				row.style.opacity = "1";
				row.getBoundingClientRect();
				row.style.maxHeight = "0px";
				row.style.marginTop = "0px";
				row.style.marginBottom = "0px";
				row.style.opacity = "0";
				setTimeout(() => {
					row.remove();
				}, 260);
			} catch {
				row.classList.remove("is-removing");
				reset();
			}
		}

		/**
		 * Pointer down starts tracking.
		 */
		function onPointerDown(e) {
			if (row.classList.contains("is-removing")) {
				return;
			}
			if (!(e instanceof PointerEvent)) {
				return;
			}
			pointerId = e.pointerId;
			startX = e.clientX;
			startY = e.clientY;
			dx = 0;
			dragging = false;
			item.setPointerCapture(pointerId);
		}

		/**
		 * Pointer move updates translation after detecting a horizontal swipe.
		 */
		function onPointerMove(e) {
			if (!(e instanceof PointerEvent)) {
				return;
			}
			if (pointerId === null || e.pointerId !== pointerId) {
				return;
			}

			const deltaX = e.clientX - startX;
			const deltaY = e.clientY - startY;

			if (!dragging) {
				if (Math.abs(deltaX) < 8) {
					return;
				}
				if (Math.abs(deltaY) > Math.abs(deltaX)) {
					return;
				}
				dragging = true;
				row.classList.add("is-swiping");
				item.classList.add("is-swiping");
				item.style.transition = "";
			}

			e.preventDefault();
			dx = Math.min(0, deltaX);
			setTranslate(dx);
		}

		/**
		 * Pointer up finalizes the gesture: either commits deletion or resets.
		 */
		function onPointerUp(e) {
			if (!(e instanceof PointerEvent)) {
				return;
			}
			if (pointerId === null || e.pointerId !== pointerId) {
				return;
			}

			try {
				item.releasePointerCapture(pointerId);
			} catch {
				// ignore
			}

			if (!dragging) {
				reset();
				return;
			}

			const rowWidth = row.offsetWidth || 0;
			const dynamicThreshold = rowWidth
				? Math.min(thresholdPx, Math.round(rowWidth * 0.35))
				: thresholdPx;

			if (Math.abs(dx) >= dynamicThreshold) {
				commitDelete();
				return;
			}

			reset();
		}

		item.style.touchAction = "pan-y";
		item.addEventListener("pointerdown", onPointerDown);
		item.addEventListener("pointermove", onPointerMove);
		item.addEventListener("pointerup", onPointerUp);
		item.addEventListener("pointercancel", onPointerUp);
	}
}
