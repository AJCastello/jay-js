type TStateWithUnsub = {
	unsub: (id: string) => void;
};

const subscriptionRegistry = new Map<
	string,
	Array<{ state: TStateWithUnsub; id: string }>
>();

export const registry = {
	register(
		subscriptionId: string,
		state: TStateWithUnsub,
		stateSubId: string,
	): void {
		if (!subscriptionRegistry.has(subscriptionId)) {
			subscriptionRegistry.set(subscriptionId, []);
		}
		subscriptionRegistry.get(subscriptionId)?.push({ state, id: stateSubId });
	},

	cleanup(subscriptionId: string): void {
		const subs = subscriptionRegistry.get(subscriptionId);
		if (subs) {
			for (const { state, id } of subs) {
				state.unsub(id);
			}
			subscriptionRegistry.delete(subscriptionId);
		}
	},

	has(subscriptionId: string): boolean {
		return subscriptionRegistry.has(subscriptionId);
	},
};
