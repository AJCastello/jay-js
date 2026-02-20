import { toast as toastApi, toastsState } from "../../handlers/handle-toast";
import { cn } from "../../utils/cn";
import type { ToasterProps } from "./toast.types";
import { ToastItem } from "./toast-item";
import "./toast.css";

export function Toast(config: ToasterProps = {}): HTMLElement {
	const instanceId = Math.random().toString(36).slice(2, 9);
	const heightsMap = new Map<string, number>();
	let expanded = config.expand || false;
	const visibleToasts = config.visibleToasts || 3;
	const position = config.position || "top-right";
	const isBottom = position.startsWith("bottom");

	const updateHeights = (id: string, height: number) => {
		const current = heightsMap.get(id);
		if (current === height) return;
		heightsMap.set(id, height);
		updatePositions();
	};

	const dismissToast = (id: string) => {
		const toastEl = container.querySelector(`[data-toast-id="${id}"]`) as HTMLElement | null;
		if (toastEl) {
			toastEl.dataset.removing = "true";
			setTimeout(() => {
				toastEl.remove();
				heightsMap.delete(id);
				updatePositions();
			}, 200);
		}
		toastApi.dismiss(id);
	};

	function updatePositions() {
		const items = Array.from(
			container.querySelectorAll("[data-toast-id]:not([data-removing='true'])"),
		) as HTMLElement[];

		for (let i = 0; i < items.length; i++) {
			const el = items[i];
			const isLast = i === items.length - 1;

			el.dataset.expanded = (expanded || isLast).toString();

			if (!expanded && !isLast) {
				let offset = 0;
				for (let j = i + 1; j < items.length; j++) {
					const jId = items[j].dataset.toastId;
					if (jId) {
						const h = heightsMap.get(jId) || 0;
						offset += h + 8;
					}
				}
				el.style.setProperty("--offset-y", `${isBottom ? offset : -offset}px`);
				el.style.setProperty("--toast-scale", `${1 - (items.length - 1 - i) * 0.03}`);
			} else {
				el.style.removeProperty("--offset-y");
				el.style.removeProperty("--toast-scale");
			}
		}
	}

	function render() {
		const toasts = toastsState.get();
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
						updatePositions();
					}, 200);
				}
			}
		}

		for (const t of toastsToShow) {
			const existing = container.querySelector(`[data-toast-id="${t.id}"]`);

			if (!existing) {
				const toastElement = ToastItem({
					toast: t,
					config,
					position,
					onHeightUpdate: updateHeights,
					onDismiss: dismissToast,
				});
				toastElement.dataset.toastId = t.id;
				container.appendChild(toastElement);
			}
		}

		requestAnimationFrame(() => updatePositions());
	}

	const container = (
		<div
			className={cn("jayjs-toast-container", config.className)}
			dataset={{ position }}
			onmouseenter={() => {
				expanded = true;
				updatePositions();
			}}
			onmouseleave={() => {
				expanded = config.expand || false;
				updatePositions();
			}}
			onmount={() => {
				toastsState.sub(`toast-renderer-${instanceId}`, render, true);

				return () => {
					toastsState.unsub(`toast-renderer-${instanceId}`);
				};
			}}
		/>
	) as HTMLElement;

	if (config.style) {
		Object.assign(container.style, config.style);
	}

	if (config.offset) {
		container.style.setProperty("--toast-offset", config.offset);
	}

	return container;
}
