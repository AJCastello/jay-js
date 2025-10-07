type TCleanupFn = () => void;

const elementSubscriptions = new WeakMap<
	HTMLElement,
	Map<string, TCleanupFn>
>();

export const lifecycleManager = {
	registerCleanup(
		element: HTMLElement,
		subscriptionId: string,
		cleanup: TCleanupFn,
	): void {
		if (!elementSubscriptions.has(element)) {
			elementSubscriptions.set(element, new Map());
		}

		const subs = elementSubscriptions.get(element);
		subs?.set(subscriptionId, cleanup);
	},

	cleanupElement(element: HTMLElement): void {
		const subs = elementSubscriptions.get(element);
		if (subs) {
			for (const cleanup of subs.values()) {
				cleanup();
			}
			elementSubscriptions.delete(element);
		}
	},

	hasCleanup(element: HTMLElement): boolean {
		return elementSubscriptions.has(element);
	},
};
