import { State } from "../core/state.js";
import { subscriberManager } from "../core/subscriber.js";
import { lifecycleManager } from "./lifecycle-manager.js";
import { registry } from "./subscription-registry.js";
import type { ISetValue, StateType } from "../types.js";

/**
 * Creates a derived state that automatically recalculates whenever states
 * accessed within the function change
 *
 * @template T Type of derived value
 * @param fn Function that calculates the derived value
 * @returns A state that updates when any dependency changes
 */
export function Derived<T>(fn: () => T): StateType<T> {
	const derivedState = State(fn());
	Effect(() => {
		derivedState.set(fn());
	});
	return derivedState;
}

/**
 * Executes a function and automatically monitors any state access
 * to create a reactive effect. The function will be executed again when
 * any accessed state changes.
 *
 * @param fn Function to be executed as an effect
 */
export function Effect(fn: () => void) {
	subscriberManager.setSubscriber(fn);
	fn();
	subscriberManager.clearSubscriber();
}

/**
 * Creates a helper for setting values in objects reactively.
 * When a state is accessed within the function, a subscription is automatically
 * created to update the value when the state changes.
 *
 * @param fn Function that returns the value to be set
 * @returns Function for setting values in objects
 */
export function Values(fn: () => any): any {
	const _setValue: ISetValue = () => {
		if (_setValue._path.length > 0) {
			let target = _setValue._object;
			for (let i = 0; i < _setValue._path.length - 1; i++) {
				if (!target[_setValue._path[i]]) {
					target[_setValue._path[i]] = {};
				}
				target = target[_setValue._path[i]];
			}
			const lastKey = _setValue._path[_setValue._path.length - 1];
			target[lastKey] = _setValue._fn();
			return;
		}
		_setValue._object = _setValue._fn();
	};
	_setValue._object = undefined;
	_setValue._path = [];
	_setValue._fn = fn;

	function _set_value_effect(object: any, ...path: string[]) {
		_setValue._object = object;
		_setValue._path = path;

		if (object instanceof HTMLElement) {
			const subscriptionId = subscriberManager.generateFunctionHash(_setValue);

			setupElementCleanup(object, subscriptionId);

			subscriberManager.setTrackingContext(subscriptionId);
			Effect(_setValue);
			subscriberManager.setTrackingContext(null);
		} else {
			Effect(_setValue);
		}
	}
	return _set_value_effect;
}

function setupElementCleanup(element: HTMLElement, subscriptionId: string): void {
	if (!lifecycleManager.hasCleanup(element)) {
		const originalUnmount = (element as any).onunmount;

		(element as any).onunmount = function () {
			lifecycleManager.cleanupElement(element);
			if (originalUnmount) {
				originalUnmount.call(this);
			}
		};
	}

	lifecycleManager.registerCleanup(element, subscriptionId, () => {
		registry.cleanup(subscriptionId);
	});
}
