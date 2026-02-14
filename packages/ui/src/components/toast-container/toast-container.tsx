import { setDefaultDuration } from "../../handlers/handle-toast";
import { Toast } from "../toast/toast";
import type { ToasterProps } from "../toast/toast.types";

export function ToastContainer(props: ToasterProps = {}): HTMLElement {
	const config: ToasterProps = {
		position: props.position || "top-right",
		richColors: props.richColors !== undefined ? props.richColors : false,
		expand: props.expand !== undefined ? props.expand : false,
		duration: props.duration || 4000,
		visibleToasts: props.visibleToasts || 3,
		closeButton: props.closeButton !== undefined ? props.closeButton : true,
		className: props.className,
		style: props.style,
		offset: props.offset,
		theme: props.theme || "system",
		classNames: props.classNames,
		pauseWhenPageIsHidden: props.pauseWhenPageIsHidden !== undefined ? props.pauseWhenPageIsHidden : true,
	};

	setDefaultDuration(config.duration || 4000);

	const toastElement = Toast(config);

	let container = document.querySelector(".jayjs-toaster-root");
	if (!container) {
		container = document.createElement("div");
		container.className = "jayjs-toaster-root";
		document.body.appendChild(container);
	}

	container.appendChild(toastElement);

	return toastElement;
}
