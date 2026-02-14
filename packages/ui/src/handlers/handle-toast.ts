import { state } from "@jay-js/system";
import type { ExternalToast, PromiseData, PromiseT, ToastT } from "../components/toast/toast.types";

let toastCounter = 0;
let globalDefaultDuration = 4000;

function generateToastId(): string {
	return `toast-${Date.now()}-${++toastCounter}`;
}

const toastsState = state<ToastT[]>([]);
const heightsState = state<Map<string, number>>(new Map());
const expandedState = state<boolean>(false);

const timers = new Map<string, ReturnType<typeof setTimeout>>();

function setDefaultDuration(duration: number) {
	globalDefaultDuration = duration;
}

function addToast(data: Omit<ToastT, "id" | "createdAt"> & { id?: string }): string {
	const id = data.id || generateToastId();
	const duration = data.duration !== undefined ? data.duration : globalDefaultDuration;
	const newToast: ToastT = {
		...data,
		id,
		duration,
		createdAt: Date.now(),
	};

	toastsState.set((toasts) => [...toasts, newToast]);

	if (duration > 0) {
		const timer = setTimeout(() => {
			dismissToast(id);
		}, duration);
		timers.set(id, timer);
	}

	return id;
}

function dismissToast(id: string): void {
	const timer = timers.get(id);
	if (timer) {
		clearTimeout(timer);
		timers.delete(id);
	}

	toastsState.set((toasts) => toasts.filter((t) => t.id !== id));

	const currentHeights = heightsState.get();
	if (currentHeights.has(id)) {
		const newHeights = new Map(currentHeights);
		newHeights.delete(id);
		heightsState.set(newHeights, { silent: true });
	}
}

function updateToast(id: string, data: Partial<ToastT>): void {
	toastsState.set((toasts) =>
		toasts.map((t) => {
			if (t.id === id) {
				const updated = { ...t, ...data };

				if (data.duration !== undefined) {
					const existingTimer = timers.get(id);
					if (existingTimer) {
						clearTimeout(existingTimer);
						timers.delete(id);
					}

					if (data.duration > 0) {
						const timer = setTimeout(() => {
							dismissToast(id);
						}, data.duration);
						timers.set(id, timer);
					}
				}

				return updated;
			}
			return t;
		}),
	);
}

function toast(message: string | HTMLElement, data?: ExternalToast): string {
	return addToast({
		type: "default",
		message,
		...data,
	});
}

toast.success = (message: string | HTMLElement, data?: ExternalToast): string => {
	return addToast({
		type: "success",
		message,
		...data,
	});
};

toast.error = (message: string | HTMLElement, data?: ExternalToast): string => {
	return addToast({
		type: "error",
		message,
		...data,
	});
};

toast.warning = (message: string | HTMLElement, data?: ExternalToast): string => {
	return addToast({
		type: "warning",
		message,
		...data,
	});
};

toast.info = (message: string | HTMLElement, data?: ExternalToast): string => {
	return addToast({
		type: "info",
		message,
		...data,
	});
};

toast.loading = (message: string | HTMLElement, data?: ExternalToast): string => {
	return addToast({
		type: "loading",
		message,
		duration: 0,
		...data,
	});
};

toast.promise = <T>(promise: PromiseT<T>, data: PromiseData<T>, options?: ExternalToast): Promise<T> => {
	const id = addToast({
		type: "loading",
		message: data.loading || "Loading...",
		duration: 0,
		promise: true,
		...options,
	});

	const promiseToResolve = typeof promise === "function" ? promise() : promise;

	promiseToResolve
		.then((response) => {
			const successMessage = typeof data.success === "function" ? data.success(response) : data.success || "Success!";

			const successDescription =
				data.description && typeof data.description === "function" ? data.description(response) : data.description;

			updateToast(id, {
				type: "success",
				message: successMessage,
				description: successDescription,
				duration: options?.duration || 4000,
			});
		})
		.catch((error) => {
			const errorMessage = typeof data.error === "function" ? data.error(error) : data.error || "Error occurred";

			const errorDescription =
				data.description && typeof data.description === "function" ? data.description(error) : data.description;

			updateToast(id, {
				type: "error",
				message: errorMessage,
				description: errorDescription,
				duration: options?.duration || 4000,
			});
		})
		.finally(() => {
			if (data.finally) {
				void data.finally();
			}
		});

	return promiseToResolve;
};

toast.custom = (jsx: HTMLElement, data?: ExternalToast): string => {
	return addToast({
		type: "default",
		message: "",
		jsx,
		...data,
	});
};

toast.dismiss = (id?: string): void => {
	if (!id) {
		const allIds = toastsState.get().map((t) => t.id);
		for (const toastId of allIds) {
			dismissToast(toastId);
		}
		return;
	}
	dismissToast(id);
};

export { toast, toastsState, heightsState, expandedState, setDefaultDuration };
export type { ExternalToast, ToasterProps, ToastT } from "../components/toast/toast.types";
