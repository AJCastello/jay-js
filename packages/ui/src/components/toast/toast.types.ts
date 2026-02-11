import type { TBase } from "@jay-js/system";

export type TToastHorizontal = "toast-start" | "toast-center" | "toast-end";
export type TToastVertical = "toast-top" | "toast-middle" | "toast-bottom";

export type TToast = {
	horizontal?: TToastHorizontal;
	vertical?: TToastVertical;
	duration?: number;
	asChild?: boolean;
	children?: HTMLElement;
} & Omit<TBase<"div">, "tag">;

export type TToastItem = {
	id?: string;
	duration?: number;
	children: HTMLElement;
	horizontal?: TToastHorizontal;
	vertical?: TToastVertical;
};

export type THandleToastConfig = {
	toastId?: string;
	/** @deprecated Use toastId instead */
	for?: string;
	defaults?: {
		duration?: number;
		horizontal?: TToastHorizontal;
		vertical?: TToastVertical;
	};
	maxVisible?: number;
};

export type TToastControls = {
	show: (options: TToastItem) => string;
	dismiss: (id?: string) => void;
	update: (id: string, options: Partial<TToastItem>) => void;
};
