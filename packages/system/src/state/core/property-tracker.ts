import type { StateType } from "../types.js";
import { subscriberManager } from "./subscriber.js";

export class PropertyTracker {
	private proxyCache = new WeakMap<object, any>();

	createProxy<T extends object>(
		target: T,
		state: StateType<T>,
		path: string[] = [],
	): T {
		if (this.proxyCache.has(target)) {
			return this.proxyCache.get(target);
		}

		const self = this;

		const proxy = new Proxy(target, {
			get(obj: any, prop) {
				if (typeof prop === "symbol") return obj[prop];

				const value = obj[prop];
				const currentSubscriber = subscriberManager.getSubscriber();

				if (
					value &&
					typeof value === "object" &&
					!Array.isArray(value) &&
					!(value instanceof Date) &&
					!(value instanceof RegExp)
				) {
					return self.createProxy(value, state, [...path, String(prop)]);
				}

				if (currentSubscriber) {
					const propertyPath = [...path, String(prop)].join(".");
					subscriberManager.trackPropertyAccess(state, propertyPath);
				}

				return value;
			},
		});

		this.proxyCache.set(target, proxy);
		return proxy;
	}
}
