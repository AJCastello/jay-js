/**
 * Subscriber manager for the state system
 * Isolates the logic of managing the current subscriber and avoids using global variables
 */
class SubscriberManager {
	private _current: ((args?: any) => void | Promise<void>) | null = null;
	private _trackingContext: string | null = null;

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
		this._trackingContext = null;
	}

	/**
	 * Sets a tracking context ID for subscription registry
	 */
	setTrackingContext(contextId: string | null): void {
		this._trackingContext = contextId;
	}

	/**
	 * Gets the current tracking context
	 */
	getTrackingContext(): string | null {
		return this._trackingContext;
	}

	/**
	 * Generates a hash for a function for unique identification purposes
	 * @param func Function to generate the hash for
	 * @returns String hash representing the function
	 */
	generateFunctionHash(func: Function): string {
		const funcString = func.toString();
		let hash = 0;

		for (let i = 0; i < funcString.length; i++) {
			const char = funcString.charCodeAt(i);
			hash = (hash << 5) - hash + char;
			hash |= 0;
		}

		return Math.abs(hash).toString(16);
	}
}

export const subscriberManager = new SubscriberManager();
