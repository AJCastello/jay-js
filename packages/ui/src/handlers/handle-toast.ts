import { Toast } from "../components";
import type {
	THandleToastConfig,
	TToast,
	TToastControls,
	TToastHorizontal,
	TToastItem,
	TToastVertical,
} from "../components/toast/toast.types";

type TToastEntry = {
	element: HTMLElement;
	timer: ReturnType<typeof setTimeout> | null;
	positionKey: string;
};

let toastCounter = 0;

function generateToastId(): string {
	return `toast-${++toastCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

export function handleToast(config: THandleToastConfig = {}): TToastControls {
	const toastContainerId = config.toastId || config.for;
	const selector = toastContainerId ? `#${toastContainerId}` : ".toast-container";
	const containerEl = document.querySelector(selector);

	if (!containerEl) {
		throw new Error(`handleToast: No element found for selector: ${selector}`);
	}

	const container = containerEl as HTMLDivElement;
	const containerSettings = container.dataset;

	const defaults = {
		duration: Number(containerSettings.duration) || config.defaults?.duration || 5000,
		vertical: (containerSettings.vertical as TToastVertical) || config.defaults?.vertical || "toast-top",
		horizontal: (containerSettings.horizontal as TToastHorizontal) || config.defaults?.horizontal || "toast-end",
	};

	const maxVisible = config.maxVisible ?? Number.POSITIVE_INFINITY;
	const activeToasts = new Map<string, TToastEntry>();
	const queue: Array<TToastItem & { _id: string }> = [];

	function getOrCreateBucket(vertical: string, horizontal: string): HTMLElement {
		const toastList = container.querySelectorAll(".toast");
		const existing = Array.from(toastList).find(
			(el) => el.classList.contains(vertical) && el.classList.contains(horizontal),
		);
		if (existing) return existing as HTMLElement;

		const bucket = Toast({ vertical, horizontal } as TToast);
		container.appendChild(bucket);
		return bucket;
	}

	function promoteFromQueue(): void {
		if (queue.length === 0 || activeToasts.size >= maxVisible) return;
		const next = queue.shift();
		if (!next) return;
		const { _id, ...options } = next;
		showInternal(options, _id);
	}

	function showInternal(options: TToastItem, id: string): void {
		const vertical = options.vertical || defaults.vertical;
		const horizontal = options.horizontal || defaults.horizontal;
		const duration = options.duration ?? defaults.duration;
		const positionKey = `${vertical} ${horizontal}`;

		const bucket = getOrCreateBucket(vertical, horizontal);
		const element = options.children;
		bucket.prepend(element);

		let timer: ReturnType<typeof setTimeout> | null = null;
		if (duration > 0) {
			timer = setTimeout(() => {
				dismiss(id);
			}, duration);
		}

		activeToasts.set(id, { element, timer, positionKey });
	}

	function show(options: TToastItem): string {
		const id = options.id || generateToastId();

		if (activeToasts.size >= maxVisible) {
			queue.push({ ...options, _id: id });
			return id;
		}

		showInternal(options, id);
		return id;
	}

	function dismiss(id?: string): void {
		if (!id) {
			const ids = Array.from(activeToasts.keys());
			for (const toastId of ids) {
				dismiss(toastId);
			}
			queue.length = 0;
			return;
		}

		const entry = activeToasts.get(id);
		if (!entry) return;

		if (entry.timer) clearTimeout(entry.timer);
		entry.element.remove();
		activeToasts.delete(id);

		promoteFromQueue();
	}

	function update(id: string, options: Partial<TToastItem>): void {
		const entry = activeToasts.get(id);
		if (!entry) return;

		if (options.children) {
			const parent = entry.element.parentElement;
			if (parent) {
				parent.insertBefore(options.children, entry.element);
				entry.element.remove();
				entry.element = options.children;
			}
		}

		if (options.duration !== undefined) {
			if (entry.timer) clearTimeout(entry.timer);
			if (options.duration > 0) {
				entry.timer = setTimeout(() => {
					dismiss(id);
				}, options.duration);
			} else {
				entry.timer = null;
			}
		}
	}

	return { show, dismiss, update };
}
