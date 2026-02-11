import { cn } from "../../utils/cn";
import type { TToast } from "./toast.types";

function ensureHTMLDivElement(value: unknown): HTMLDivElement {
	if (value instanceof HTMLDivElement) {
		return value;
	}

	throw new Error("Toast: expected a synchronous <div> element");
}

export function Toast({
	className,
	horizontal = "toast-end",
	vertical = "toast-top",
	asChild = false,
	children,
	...props
}: TToast = {}) {
	const toastClassName = cn("toast", asChild ? "absolute" : "", horizontal, vertical, className);
	const toast = ensureHTMLDivElement(
		<div {...props} className={toastClassName}>
			{children}
		</div>,
	);

	const observer = new MutationObserver(() => {
		if (!toast.firstChild) {
			observer.disconnect();
			toast.remove();
		}
	});

	observer.observe(toast, { childList: true });
	return toast;
}
