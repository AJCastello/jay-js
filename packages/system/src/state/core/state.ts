import type { StateType, TSetOptions } from "../types.js";
import { subscriberManager } from "./subscriber.js";
import { PropertyTracker } from "./property-tracker.js";

/**
 * Helper function to detect changed properties between old and new objects
 */
function detectChanges<T>(
	oldObj: T,
	newObj: T,
	path: string[],
	changedPaths: Set<string>,
): void {
	if (oldObj === newObj) return;

	if (
		typeof oldObj !== "object" ||
		oldObj === null ||
		typeof newObj !== "object" ||
		newObj === null
	) {
		if (oldObj !== newObj) {
			changedPaths.add(path.join(".") || "*");
		}
		return;
	}

	const oldKeys = Object.keys(oldObj as any);
	const newKeys = Object.keys(newObj as any);
	const allKeys = new Set([...oldKeys, ...newKeys]);

	for (const key of allKeys) {
		const oldVal = (oldObj as any)[key];
		const newVal = (newObj as any)[key];

		if (oldVal !== newVal) {
			const currentPath = [...path, key];

			if (
				typeof oldVal === "object" &&
				oldVal !== null &&
				typeof newVal === "object" &&
				newVal !== null
			) {
				detectChanges(oldVal, newVal, currentPath, changedPaths);
			} else {
				changedPaths.add(currentPath.join("."));
			}
		}
	}
}

/**
 * Creates a reactive state container that can be subscribed to for changes
 *
 * @template T Type of the state data
 * @param data Initial value of the state
 * @returns A state object with methods to manage the state
 */
export const State = <T>(data: T): StateType<T> => {
	const propertyTracker = new PropertyTracker();

	const state: StateType<T> = {
		/**
		 * Sets a new value for the state and notifies subscribers
		 *
		 * @param newData New data value or function that receives the current state and returns new state
		 * @param options Configuration options for the update operation
		 */
		set: (newData: T | ((currentState: T) => T), options?: TSetOptions): void => {
			const changedPaths = new Set<string>();
			const oldData = data;
			let newValue: T;

			if (typeof newData === "function") {
				newValue = (newData as (currentState: T) => T)(data);
			} else {
				newValue = newData;
			}

			if (state._propertyEffects.size > 0) {
				detectChanges(oldData, newValue, [], changedPaths);
			}

			data = newValue;

			if (state._proxiedValue) {
				if (typeof data === "object" && data !== null) {
					state._proxiedValue = propertyTracker.createProxy(data as any, state);
				} else {
					state._proxiedValue = undefined;
				}
			}

			if (options?.silent) {
				return;
			}

			if (state.effects.size === 0) {
				return;
			}

			if (options?.target) {
				if (Array.isArray(options.target)) {
					for (const item of options.target) {
						const effect = state.effects.get(item);
						if (effect) {
							effect(data);
						}
					}
					return;
				}

				const effect = state.effects.get(options.target);
				if (effect) {
					effect(data);
				}
				return;
			}

			if (state._propertyEffects.size > 0 && changedPaths.size > 0) {
				const subscribersToNotify = new Set<string>();

				for (const changedPath of changedPaths) {
					if (state._propertyEffects.has(changedPath)) {
						for (const subId of state._propertyEffects.get(changedPath)!) {
							subscribersToNotify.add(subId);
						}
					}

					for (const [trackedPath, subscribers] of state._propertyEffects) {
						if (changedPath.startsWith(trackedPath + ".")) {
							for (const subId of subscribers) {
								subscribersToNotify.add(subId);
							}
						}
					}
				}

				for (const [id, effect] of state.effects) {
					if (subscribersToNotify.has(id) || !state._subscriberPaths.has(id)) {
						effect(data);
					}
				}
			} else {
				for (const [_, effect] of state.effects) {
					effect(data);
				}
			}
		},

		/**
		 * Gets the current value of the state
		 *
		 * @param callback Optional callback function that receives the current state value
		 * @returns The current state value
		 */
		get: (callback?: (data: T) => void): T => {
			if (callback) {
				callback(data);
			}
			return data;
		},

		/**
		 * Subscribes to state changes with a specific ID
		 *
		 * @param id Unique identifier for this subscription
		 * @param effect Callback function to be called when state changes
		 * @param run Whether to immediately run the effect with current state
		 * @returns Result of the effect if run is true
		 */
		sub: (id: string, effect: (data: T) => any, run = false): any => {
			state.effects.set(id, effect);

			const accessedPaths = subscriberManager.getAccessedPaths(state);

			if (accessedPaths.size > 0) {
				state._subscriberPaths.set(id, new Set(accessedPaths));

				for (const path of accessedPaths) {
					if (!state._propertyEffects.has(path)) {
						state._propertyEffects.set(path, new Set());
					}
					state._propertyEffects.get(path)!.add(id);
				}
			}

			if (run) {
				return effect(data);
			}
		},

		/**
		 * Unsubscribes from state changes by ID
		 *
		 * @param id ID of the subscription to remove
		 */
		unsub: (id: string) => {
			state.effects.delete(id);

			if (state._subscriberPaths.has(id)) {
				const paths = state._subscriberPaths.get(id)!;
				for (const path of paths) {
					state._propertyEffects.get(path)?.delete(id);
					if (state._propertyEffects.get(path)?.size === 0) {
						state._propertyEffects.delete(path);
					}
				}
				state._subscriberPaths.delete(id);
			}
		},

		/**
		 * Manually triggers notifications to subscribers
		 *
		 * @param ids Specific subscriber IDs to trigger, if none provided all subscribers will be notified
		 */
		trigger: (...ids: string[]): void => {
			if (state.effects.size === 0) {
				return;
			}

			if (ids.length > 0) {
				for (let i = 0; i < ids.length; i++) {
					const effect = state.effects.get(ids[i]);
					if (effect) {
						effect(data);
					}
				}
				return;
			}

			for (const [, item] of state.effects) {
				item(data);
			}
		},

		/**
		 * Clears all subscriptions and optionally sets a new value
		 *
		 * @param newData Optional new value for the state
		 */
		clear: (newData?: T | ((currentState: T) => T)): void => {
			if (typeof newData === "function") {
				data = (newData as (currentState: T) => T)(data);
			} else if (newData !== undefined) {
				data = newData;
			} else {
				data = undefined as unknown as T;
			}

			state.effects.clear();
			state._propertyEffects.clear();
			state._subscriberPaths.clear();
			state._proxiedValue = undefined;
		},

		/**
		 * Map of all registered effect callbacks
		 */
		effects: new Map(),

		/**
		 * Internal: Map of property paths to subscriber IDs for granular reactivity
		 */
		_propertyEffects: new Map(),

		/**
		 * Internal: Map of subscriber IDs to property paths they access
		 */
		_subscriberPaths: new Map(),

		/**
		 * Internal: Cached proxy wrapper for granular property tracking
		 */
		_proxiedValue: undefined,

		/**
		 * Getter for state value that automatically registers the current subscriber
		 * Returns a Proxy for objects to enable granular reactivity tracking
		 */
		get value() {
			const currentSubscriber = subscriberManager.getSubscriber();

			if (currentSubscriber) {
				subscriberManager.trackStateAccess(state);
			}

			if (typeof data === "object" && data !== null) {
				if (!state._proxiedValue) {
					state._proxiedValue = propertyTracker.createProxy(data as any, state);
				}
				return state._proxiedValue as T;
			}

			return data;
		},

		/**
		 * Setter for state value
		 */
		set value(newData: T) {
			this.set(newData);
		},
	};

	return state;
};
