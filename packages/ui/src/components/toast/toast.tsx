import { expandedState, heightsState, toast as toastApi, toastsState } from "../../handlers/handle-toast";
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
		const current = heightsMap.get(id);
		if (current === height) return;
		heightsMap.set(id, height);
		heightsState.set(new Map(heightsMap), { silent: true });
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
		toastApi.dismiss(id);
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

		for (let i = 0; i < toastsToShow.length; i++) {
			const t = toastsToShow[i];
			const existingElement = container.querySelector(`[data-toast-id="${t.id}"]`);

			if (!existingElement) {
				const toastElement = ToastItem({
					toast: t,
					config,
					index: i,
					totalToasts: toastsToShow.length,
					heights: heightsState.get(),
					expanded,
					onHeightUpdate: updateHeights,
					onDismiss: dismissToast,
				});

				toastElement.dataset.toastId = t.id;
				container.appendChild(toastElement);
			} else {
				const htmlElement = existingElement as HTMLElement;
				htmlElement.dataset.expanded = (expanded || i === toastsToShow.length - 1).toString();
			}
		}
	};

	toastsState.sub("toast-renderer", render, true);
	expandedState.sub("toast-expanded-renderer", render);

	observeRemoval(container, () => {
		toastsState.unsub("toast-renderer");
		expandedState.unsub("toast-expanded-renderer");
	});

	return container;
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
