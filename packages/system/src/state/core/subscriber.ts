import type { StateType } from "../types.js";

/**
 * Subscriber manager for the state system
 * Isolates the logic of managing the current subscriber and avoids using global variables
 */
class SubscriberManager {
	// The current active subscriber
	private _current: ((args?: any) => void | Promise<void>) | null = null;
	// Counter to ensure unique subscription IDs
	private _counter = 0;
	// Property access log for granular reactivity
	private _propertyAccessLog: Map<StateType<any>, Set<string>> = new Map();

	/**
	 * Sets the current subscriber
	 * @param subscriber Function to be set as the current subscriber
	 */
	setSubscriber(subscriber: ((args?: any) => void | Promise<void>) | null): void {
		this._current = subscriber;
	}

	/**
	 * Gets the current subscriber
	 * @returns The current subscriber or null if none exists
	 */
	getSubscriber(): ((args?: any) => void | Promise<void>) | null {
		return this._current;
	}

	/**
	 * Checks if there is an active subscriber
	 * @returns true if there is an active subscriber, false otherwise
	 */
	hasSubscriber(): boolean {
		return this._current !== null;
	}

	/**
	 * Clears the current subscriber
	 */
	clearSubscriber(): void {
		this._current = null;
	}

	/**
	 * Generates a hash for a function for unique identification purposes
	 * @param func Function to generate the hash for
	 * @returns String hash representing the function
	 */
	generateFunctionHash(func: (...args: never) => unknown): string {
		const funcString = func.toString();
		let hash = 0;

		for (let i = 0; i < funcString.length; i++) {
			const char = funcString.charCodeAt(i);
			hash = (hash << 5) - hash + char;
			hash |= 0;
		}

		const uniqueId = this._counter++;
		return `${Math.abs(hash).toString(16)}-${uniqueId}`;
	}

	/**
	 * Tracks state access during subscriber execution
	 * @param state State that was accessed
	 */
	trackStateAccess(state: StateType<any>): void {
		if (!this._propertyAccessLog.has(state)) {
			this._propertyAccessLog.set(state, new Set());
		}
	}

	/**
	 * Tracks property access for a state during subscriber execution
	 * @param state State whose property was accessed
	 * @param propertyPath Path to the property that was accessed
	 */
	trackPropertyAccess(state: StateType<any>, propertyPath: string): void {
		if (!this._propertyAccessLog.has(state)) {
			this._propertyAccessLog.set(state, new Set());
		}
		this._propertyAccessLog.get(state)!.add(propertyPath);
	}

	/**
	 * Gets all states that were accessed during subscriber execution
	 * @returns Array of states that were accessed
	 */
	getAccessedStates(): StateType<any>[] {
		return Array.from(this._propertyAccessLog.keys());
	}

	/**
	 * Gets all property paths accessed for a given state
	 * @param state State to get accessed paths for
	 * @returns Set of property paths that were accessed
	 */
	getAccessedPaths(state: StateType<any>): Set<string> {
		return this._propertyAccessLog.get(state) || new Set();
	}

	/**
	 * Clears the property access log
	 */
	clearPropertyAccessLog(): void {
		this._propertyAccessLog.clear();
	}
}

// Exports a single instance of the manager to be shared across the application
export const subscriberManager = new SubscriberManager();
