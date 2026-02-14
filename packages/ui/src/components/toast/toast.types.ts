export type ToastTypes = "default" | "success" | "error" | "warning" | "info" | "loading";

export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export type ActionButtonProps = {
	label: string;
	onClick: (event: MouseEvent) => void;
};

export type ToastClassNames = {
	toast?: string;
	title?: string;
	description?: string;
	actionButton?: string;
	cancelButton?: string;
	closeButton?: string;
	success?: string;
	error?: string;
	warning?: string;
	info?: string;
	loading?: string;
};

export type ToastT = {
	id: string;
	type: ToastTypes;
	message: string | HTMLElement;
	description?: string | HTMLElement;
	duration?: number;
	position?: ToastPosition;
	icon?: HTMLElement | string;
	action?: ActionButtonProps;
	cancel?: ActionButtonProps;
	closeButton?: boolean;
	dismissible?: boolean;
	className?: string;
	classNames?: ToastClassNames;
	style?: Partial<CSSStyleDeclaration>;
	important?: boolean;
	createdAt: number;
	promise?: boolean;
	jsx?: HTMLElement;
};

export type ExternalToast = Omit<ToastT, "id" | "type" | "message" | "createdAt"> & {
	id?: string;
};

export type PromiseT<T = unknown> = Promise<T> | (() => Promise<T>);

export type PromiseData<T = unknown> = {
	loading?: string | HTMLElement;
	success?: string | HTMLElement | ((data: T) => string | HTMLElement);
	error?: string | HTMLElement | ((error: unknown) => string | HTMLElement);
	description?: string | HTMLElement | ((data: T | unknown) => string | HTMLElement);
	finally?: () => void | Promise<void>;
};

export type ToasterProps = {
	position?: ToastPosition;
	richColors?: boolean;
	expand?: boolean;
	duration?: number;
	visibleToasts?: number;
	closeButton?: boolean;
	className?: string;
	style?: Partial<CSSStyleDeclaration>;
	offset?: string;
	theme?: "light" | "dark" | "system";
	classNames?: ToastClassNames;
	pauseWhenPageIsHidden?: boolean;
};

export type ToastHeights = {
	[key: string]: number;
};

export type ToastState = {
	toasts: ToastT[];
	heights: ToastHeights;
	expanded: boolean;
};

export type ToastActionType = "ADD" | "UPDATE" | "REMOVE" | "REMOVE_ALL" | "SET_HEIGHT" | "SET_EXPANDED";
