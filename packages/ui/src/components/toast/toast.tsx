import { expandedState, heightsState, toastsState } from "../../handlers/handle-toast";
import type { ToasterProps } from "./toast.types";
import { ToastItem } from "./toast-item";
import "./toast.css";

export function Toast(config: ToasterProps = {}): HTMLElement {
	const container = document.createElement("div");
	container.className = "jayjs-toast-container";
	container.dataset.position = config.position || "top-right";

	if (config.className) {
		container.className += ` ${config.className}`;
	}

	if (config.style) {
		Object.assign(container.style, config.style);
	}

	const heightsMap = new Map<string, number>();

	const updateHeights = (id: string, height: number) => {
		heightsMap.set(id, height);
		heightsState.set(new Map(heightsMap));
	};

	const dismissToast = (id: string) => {
		const toastElement = container.querySelector(`[data-toast-id="${id}"]`);
		if (toastElement) {
			(toastElement as HTMLElement).dataset.removing = "true";
			setTimeout(() => {
				toastElement.remove();
				heightsMap.delete(id);
			}, 200);
		}
	};

	container.addEventListener("mouseenter", () => {
		expandedState.set(true);
	});

	container.addEventListener("mouseleave", () => {
		expandedState.set(false);
	});

	const visibleToasts = config.visibleToasts || 3;

	const render = () => {
		const toasts = toastsState.get();
		const heights = heightsState.get();
		const expanded = expandedState.get();

		const toastsToShow = toasts.slice(-visibleToasts);

		const existingIds = new Set(
			Array.from(container.querySelectorAll("[data-toast-id]"))
				.map((el) => (el as HTMLElement).dataset.toastId)
				.filter((id): id is string => id !== undefined),
		);
		const currentIds = new Set(toastsToShow.map((t) => t.id));

		for (const id of existingIds) {
			if (!currentIds.has(id)) {
				const element = container.querySelector(`[data-toast-id="${id}"]`);
				if (element) {
					(element as HTMLElement).dataset.removing = "true";
					setTimeout(() => {
						element.remove();
						heightsMap.delete(id);
					}, 200);
				}
			}
		}

		const fragment = document.createDocumentFragment();
		const toRender: HTMLElement[] = [];

		for (let i = 0; i < toastsToShow.length; i++) {
			const toast = toastsToShow[i];
			const existingElement = container.querySelector(`[data-toast-id="${toast.id}"]`);

			if (!existingElement) {
				const toastElement = ToastItem({
					toast,
					config,
					index: i,
					totalToasts: toastsToShow.length,
					heights,
					expanded,
					onHeightUpdate: updateHeights,
					onDismiss: dismissToast,
				});

				toastElement.dataset.toastId = toast.id;
				toRender.push(toastElement);
			} else {
				const htmlElement = existingElement as HTMLElement;
				htmlElement.dataset.expanded = (expanded || i === toastsToShow.length - 1).toString();

				if (i !== toastsToShow.length - 1) {
					const offset = calculateOffset(i, heights, toast.id, toastsToShow);
					htmlElement.style.setProperty("--offset-y", `${offset}px`);
				} else {
					htmlElement.style.removeProperty("--offset-y");
				}
			}
		}

		for (const element of toRender) {
			fragment.appendChild(element);
		}

		if (fragment.hasChildNodes()) {
			container.appendChild(fragment);
		}
	};

	toastsState.sub("toast-renderer", render, true);
	heightsState.sub("toast-heights-renderer", render);
	expandedState.sub("toast-expanded-renderer", render);

	observeRemoval(container, () => {
		toastsState.unsub("toast-renderer");
		heightsState.unsub("toast-heights-renderer");
		expandedState.unsub("toast-expanded-renderer");
	});

	return container;
}

function calculateOffset(index: number, heights: Map<string, number>, _currentId: string, toasts: any[]): number {
	let offset = 0;

	for (let i = index + 1; i < toasts.length; i++) {
		const toast = toasts[i];
		const height = heights.get(toast.id) || 0;
		offset += height + 8;
	}

	return offset * -1;
}

function observeRemoval(element: HTMLElement, callback: () => void): () => void {
	const observer = new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			for (const removed of Array.from(mutation.removedNodes)) {
				if (removed === element) {
					callback();
					observer.disconnect();
					return;
				}
			}
		}
	});

	if (element.parentNode) {
		observer.observe(element.parentNode, { childList: true });
	}

	return () => observer.disconnect();
}
