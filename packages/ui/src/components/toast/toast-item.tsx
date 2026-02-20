import { cn } from "../../utils/cn";
import type { ToasterProps, ToastT } from "./toast.types";
import { setupSwipeHandlers } from "./toast-gestures";
import { CloseIcon, getIconForType } from "./toast-icons";

type ToastItemProps = {
	toast: ToastT;
	config: ToasterProps;
	position: string;
	onHeightUpdate: (id: string, height: number) => void;
	onDismiss: (id: string) => void;
};

function getClassNameForType(type: string, classNames?: ToastT["classNames"]): string | undefined {
	if (!classNames) return undefined;
	switch (type) {
		case "success":
			return classNames.success;
		case "error":
			return classNames.error;
		case "warning":
			return classNames.warning;
		case "info":
			return classNames.info;
		case "loading":
			return classNames.loading;
		default:
			return undefined;
	}
}

export function ToastItem({ toast, config, position, onHeightUpdate, onDismiss }: ToastItemProps): HTMLElement {
	const iconElement = toast.icon ? (
		typeof toast.icon === "string" ? (
			<span>{toast.icon}</span>
		) : (
			toast.icon
		)
	) : (
		getIconForType(toast.type)
	);

	const titleContent = typeof toast.message === "string" ? toast.message : undefined;

	const descriptionContent = toast.description && typeof toast.description === "string" ? toast.description : undefined;

	const toastElement = (
		<div
			className={cn("jayjs-toast", toast.className, toast.classNames?.toast)}
			dataset={{
				type: toast.type,
				position,
				expanded: "false",
				richColors: (config.richColors || false).toString(),
			}}
			onmount={(element: HTMLElement) => {
				const resizeObserver = new ResizeObserver((entries) => {
					for (const entry of entries) {
						onHeightUpdate(toast.id, entry.contentRect.height);
					}
				});
				resizeObserver.observe(element);

				let cleanupSwipe: (() => void) | undefined;
				if (toast.dismissible !== false) {
					cleanupSwipe = setupSwipeHandlers(element, () => onDismiss(toast.id));
				}

				return () => {
					resizeObserver.disconnect();
					cleanupSwipe?.();
				};
			}}
		>
			<div className="jayjs-toast-content">
				{toast.jsx ? (
					toast.jsx
				) : (
					<>
						{iconElement ? (
							<div
								className={cn(
									"jayjs-toast-icon",
									toast.classNames?.icon,
									getClassNameForType(toast.type, toast.classNames),
								)}
							>
								{iconElement}
							</div>
						) : null}
						<div className="jayjs-toast-text">
							<div className={cn("jayjs-toast-title", toast.classNames?.title)}>{titleContent ?? toast.message}</div>
							{toast.description ? (
								<div className={cn("jayjs-toast-description", toast.classNames?.description)}>
									{descriptionContent ?? toast.description}
								</div>
							) : null}
							{toast.action || toast.cancel ? (
								<div className="jayjs-toast-actions">
									{toast.action ? (
										<button
											type="button"
											className={cn("jayjs-toast-action-button", toast.classNames?.actionButton)}
											onclick={(e: MouseEvent) => {
												toast.action?.onClick(e);
											}}
										>
											{toast.action.label}
										</button>
									) : null}
									{toast.cancel ? (
										<button
											type="button"
											className={cn("jayjs-toast-cancel-button", toast.classNames?.cancelButton)}
											onclick={(e: MouseEvent) => {
												toast.cancel?.onClick(e);
												onDismiss(toast.id);
											}}
										>
											{toast.cancel.label}
										</button>
									) : null}
								</div>
							) : null}
						</div>
					</>
				)}
			</div>
			{toast.closeButton !== false && config.closeButton !== false ? (
				<button
					type="button"
					className={cn("jayjs-toast-close", toast.classNames?.closeButton)}
					aria-label="Close toast"
					onclick={() => onDismiss(toast.id)}
				>
					{CloseIcon()}
				</button>
			) : null}
		</div>
	) as HTMLElement;

	if (toast.style) {
		Object.assign(toastElement.style, toast.style);
	}

	return toastElement;
}
