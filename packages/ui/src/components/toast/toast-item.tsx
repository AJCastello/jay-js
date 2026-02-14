import { cn } from "../../utils/cn";
import type { ToasterProps, ToastT } from "./toast.types";
import { setupSwipeHandlers } from "./toast-gestures";
import { CloseIcon, getIconForType } from "./toast-icons";

type ToastItemProps = {
	toast: ToastT;
	config: ToasterProps;
	index: number;
	totalToasts: number;
	heights: Map<string, number>;
	expanded: boolean;
	onHeightUpdate: (id: string, height: number) => void;
	onDismiss: (id: string) => void;
};

export function ToastItem({
	toast,
	config,
	index,
	totalToasts,
	heights,
	expanded,
	onHeightUpdate,
	onDismiss,
}: ToastItemProps): HTMLElement {
	const isLast = index === totalToasts - 1;
	const offset = calculateOffset(index, heights, toast.id);

	const toastElement = document.createElement("div");
	toastElement.className = cn("jayjs-toast", toast.className, toast.classNames?.toast);
	toastElement.dataset.type = toast.type;
	toastElement.dataset.position = toast.position || config.position || "top-right";
	toastElement.dataset.expanded = (expanded || isLast).toString();
	toastElement.dataset.richColors = (config.richColors || false).toString();

	if (!isLast) {
		toastElement.style.setProperty("--offset-y", `${offset}px`);
	}

	if (toast.style) {
		Object.assign(toastElement.style, toast.style);
	}

	const contentDiv = document.createElement("div");
	contentDiv.className = "jayjs-toast-content";

	if (toast.jsx) {
		contentDiv.appendChild(toast.jsx);
	} else {
		const iconElement = toast.icon
			? typeof toast.icon === "string"
				? createTextNode(toast.icon)
				: toast.icon
			: getIconForType(toast.type);

		if (iconElement) {
			const iconWrapper = document.createElement("div");
			iconWrapper.className = cn("jayjs-toast-icon", toast.classNames?.success);
			iconWrapper.appendChild(iconElement);
			contentDiv.appendChild(iconWrapper);
		}

		const textDiv = document.createElement("div");
		textDiv.className = "jayjs-toast-text";

		const titleElement = document.createElement("div");
		titleElement.className = cn("jayjs-toast-title", toast.classNames?.title);
		if (typeof toast.message === "string") {
			titleElement.textContent = toast.message;
		} else {
			titleElement.appendChild(toast.message);
		}
		textDiv.appendChild(titleElement);

		if (toast.description) {
			const descElement = document.createElement("div");
			descElement.className = cn("jayjs-toast-description", toast.classNames?.description);
			if (typeof toast.description === "string") {
				descElement.textContent = toast.description;
			} else {
				descElement.appendChild(toast.description);
			}
			textDiv.appendChild(descElement);
		}

		if (toast.action || toast.cancel) {
			const actionsDiv = document.createElement("div");
			actionsDiv.className = "jayjs-toast-actions";

			if (toast.action) {
				const actionButton = document.createElement("button");
				actionButton.className = cn("jayjs-toast-action-button", toast.classNames?.actionButton);
				actionButton.textContent = toast.action.label;
				actionButton.onclick = (e) => {
					toast.action?.onClick(e as MouseEvent);
				};
				actionsDiv.appendChild(actionButton);
			}

			if (toast.cancel) {
				const cancelButton = document.createElement("button");
				cancelButton.className = cn("jayjs-toast-cancel-button", toast.classNames?.cancelButton);
				cancelButton.textContent = toast.cancel.label;
				cancelButton.onclick = (e) => {
					toast.cancel?.onClick(e as MouseEvent);
					onDismiss(toast.id);
				};
				actionsDiv.appendChild(cancelButton);
			}

			textDiv.appendChild(actionsDiv);
		}

		contentDiv.appendChild(textDiv);
	}

	toastElement.appendChild(contentDiv);

	if (toast.closeButton !== false && config.closeButton !== false) {
		const closeButton = document.createElement("button");
		closeButton.className = cn("jayjs-toast-close", toast.classNames?.closeButton);
		closeButton.setAttribute("aria-label", "Close toast");
		closeButton.appendChild(CloseIcon());
		closeButton.onclick = () => onDismiss(toast.id);
		toastElement.appendChild(closeButton);
	}

	const resizeObserver = new ResizeObserver((entries) => {
		for (const entry of entries) {
			const height = entry.contentRect.height;
			onHeightUpdate(toast.id, height);
		}
	});
	resizeObserver.observe(toastElement);

	if (toast.dismissible !== false) {
		const cleanupSwipe = setupSwipeHandlers(toastElement, () => onDismiss(toast.id));

		const originalRemove = toastElement.remove.bind(toastElement);
		toastElement.remove = () => {
			cleanupSwipe();
			resizeObserver.disconnect();
			originalRemove();
		};
	}

	return toastElement;
}

function calculateOffset(index: number, heights: Map<string, number>, currentId: string): number {
	let offset = 0;
	const heightsArray = Array.from(heights.entries());

	for (let i = index + 1; i < heightsArray.length; i++) {
		const [id, height] = heightsArray[i];
		if (id !== currentId) {
			offset += height + 8;
		}
	}

	return offset * -1;
}

function createTextNode(text: string): HTMLElement {
	const span = document.createElement("span");
	span.textContent = text;
	return span;
}
