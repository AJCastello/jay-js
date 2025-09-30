import type { StateType, TSetOptions } from "../types.js";
import { subscriberManager } from "./subscriber.js";
import { contextDetector } from "../utils/context-detection.js";
import { Effect } from "../utils/helpers.js";

/**
 * Creates a reactive state container with automatic component binding detection
 * When state.value is accessed in a component property context, it automatically
 * creates reactive bindings without needing to wrap in Values()
 *
 * @template T Type of the state data
 * @param data Initial value of the state
 * @returns A state object with enhanced automatic reactivity
 */
export const AutoReactiveState = <T>(data: T): StateType<T> => {
	const state: StateType<T> = {
		set: (newData: T | ((currentState: T) => T), options?: TSetOptions): void => {
			let newValue: T;

			if (typeof newData === "function") {
				newValue = (newData as (currentState: T) => T)(data);
			} else {
				newValue = newData;
			}

			data = newValue;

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

			for (const [_, effect] of state.effects) {
				effect(data);
			}
		},

		get: (callback?: (data: T) => void): T => {
			if (callback) {
				callback(data);
			}
			return data;
		},

		sub: (id: string, effect: (data: T) => any, run = false): any => {
			state.effects.set(id, effect);
			if (run) {
				return effect(data);
			}
		},

		unsub: (id: string) => {
			state.effects.delete(id);
		},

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

		clear: (newData?: T | ((currentState: T) => T)): void => {
			if (typeof newData === "function") {
				data = (newData as (currentState: T) => T)(data);
			} else if (newData !== undefined) {
				data = newData;
			} else {
				data = undefined as unknown as T;
			}

			state.effects.clear();
		},

		effects: new Map(),

		get value() {
			const currentSubscriber = subscriberManager.getSubscriber();
			if (currentSubscriber) {
				let hash: string;

				if (currentSubscriber.name.includes("_setValue") && (currentSubscriber as any)._fn) {
					hash = subscriberManager.generateFunctionHash((currentSubscriber as any)._fn);
				} else {
					hash = subscriberManager.generateFunctionHash(currentSubscriber);
				}

				state.sub(hash, currentSubscriber);
			} else {
				// Check if we're in a component context via stack analysis
				if (contextDetector.detectComponentFromStack()) {
					// Return a special function that will be detected by the enhanced Base component
					const autoReactiveValue = function _auto_reactive_value(element: HTMLElement, propName: string) {
						const hash = contextDetector.generatePropertyHash(element, propName);
						contextDetector.registerReactiveProperty(element, propName);

						// Create the reactive binding
						state.sub(hash, (newValue) => {
							if (propName === 'style' && typeof newValue === 'object') {
								Object.assign((element as any).style, newValue);
							} else {
								(element as any)[propName] = newValue;
							}
						});

						return state.get();
					};

					// Mark this function for detection by Base component
					(autoReactiveValue as any).__isAutoReactive = true;
					return autoReactiveValue as unknown as T;
				}
			}

			return this.get();
		},

		set value(newData: T) {
			this.set(newData);
		},
	};

	// Return a Proxy that enhances the state behavior
	return new Proxy(state, {
		get(target, prop, receiver) {
			if (prop === 'value') {
				// Enhanced value getter with automatic component detection
				const currentSubscriber = subscriberManager.getSubscriber();
				if (currentSubscriber) {
					// Use normal subscriber flow for Effect/Values contexts
					let hash: string;

					if (currentSubscriber.name.includes("_setValue") && (currentSubscriber as any)._fn) {
						hash = subscriberManager.generateFunctionHash((currentSubscriber as any)._fn);
					} else {
						hash = subscriberManager.generateFunctionHash(currentSubscriber);
					}

					target.sub(hash, currentSubscriber);
					return target.get();
				}

				// Check for component context
				if (contextDetector.isInComponent() || contextDetector.detectComponentFromStack()) {
					// Return a special function for auto-reactive binding
					const autoReactiveFunction = function _auto_reactive_value(element: HTMLElement, propName: string) {
						contextDetector.registerReactiveProperty(element, propName);

						// Create reactive effect
						Effect(() => {
							const newValue = target.get();
							if (propName === 'style' && typeof newValue === 'object') {
								Object.assign((element as any).style, newValue);
							} else {
								(element as any)[propName] = newValue;
							}
						});

						return target.get();
					};

					// Mark for Base component detection
					(autoReactiveFunction as any).__isAutoReactive = true;
					return autoReactiveFunction as unknown as T;
				}

				// Default behavior - just return the value
				return target.get();
			}

			return Reflect.get(target, prop, receiver);
		}
	});
};