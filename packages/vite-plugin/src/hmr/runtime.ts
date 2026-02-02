/**
 * @file HMR Runtime for Jay JS
 * @description Main runtime functions for Hot Module Replacement
 */

import type {
	ComponentFunction,
	ComponentOptions,
	ComponentRegistrationData,
	HMRRegistry,
	ViteHotContext,
} from "./types.js";
import {
	createRegistry,
	getComponent as getComponentFromRegistry,
	registerComponent,
} from "./registry.js";

/** Global map of component ID to current implementation */
const componentVersions = new Map<string, ComponentFunction>();

/** Global map of component ID to its proxy */
const componentProxies = new Map<string, ComponentFunction>();

/**
 * Creates a new component registry for a module
 */
export function $$registry(): HMRRegistry {
	return createRegistry();
}

/**
 * Registers a component for HMR
 *
 * @param registry - The module's HMR registry
 * @param id - Unique component identifier
 * @param component - The component function
 * @param options - Component options
 * @returns The HMR-wrapped component proxy
 */
export function $$component<P>(
	registry: HMRRegistry,
	id: string,
	component: ComponentFunction<P>,
	options: ComponentOptions = {},
): ComponentFunction<P> {
	// Always update the current version
	componentVersions.set(id, component as ComponentFunction);

	// Check if we already have a proxy for this component
	let proxy = componentProxies.get(id) as ComponentFunction<P> | undefined;

	if (!proxy) {
		// Create a new proxy that always calls the latest version
		proxy = function HMRProxy(props: P): HTMLElement | Promise<HTMLElement> {
			const currentVersion = componentVersions.get(id);
			if (!currentVersion) {
				throw new Error(`[Jay JS HMR] Component ${id} not found in registry`);
			}
			return currentVersion(props);
		} as ComponentFunction<P>;

		// Name the proxy for debugging
		Object.defineProperty(proxy, "name", {
			value: `HMR(${id})`,
			configurable: true,
		});

		componentProxies.set(id, proxy as ComponentFunction);
	}

	// Create registration data
	const registrationData: ComponentRegistrationData<P> = {
		id,
		component,
		proxy,
		update: (fn) => {
			componentVersions.set(id, fn());
		},
		instances: new Set(),
		...options,
	};

	// Register in both module and global registry
	registry.components.set(id, registrationData as ComponentRegistrationData);
	registerComponent(id, registrationData as ComponentRegistrationData);

	return proxy;
}

/**
 * Handles HMR refresh from Vite
 */
export function $$refresh(hot: ViteHotContext, registry: HMRRegistry): void {
	// Get component IDs from this module
	const componentIds = Array.from(registry.components.keys());

	if (componentIds.length === 0) {
		// No components in this module, accept anyway to prevent reload
		hot.accept();
		return;
	}

	// Check if this is the first time we're setting up HMR for this module
	const hotData = hot.data as { initialized?: boolean; componentIds?: string[] } | undefined;

	if (!hotData?.initialized) {
		// First time - setup HMR acceptance
		console.log(`[Jay JS HMR] Registered: ${componentIds.join(", ")}`);

		// Mark as initialized and store component IDs
		(hot.data as { initialized: boolean; componentIds: string[] }).initialized = true;
		(hot.data as { componentIds: string[] }).componentIds = componentIds;

		// Accept updates - no callback needed because the module re-executes
		// and $$component() will update componentVersions automatically
		hot.accept();
		return;
	}

	// This is a re-execution after an update
	console.log(`[Jay JS HMR] ✓ Updated: ${componentIds.join(", ")}`);
}

/**
 * Declines HMR and forces full page reload
 */
export function $$decline(hot: ViteHotContext): void {
	hot.invalidate();
}

/**
 * Checks if HMR is available
 */
export function isHMRAvailable(): boolean {
	return typeof import.meta !== "undefined" && !!(import.meta as unknown as Record<string, unknown>).hot;
}

/**
 * Gets HMR context if available
 */
export function getHMRContext(): ViteHotContext | undefined {
	if (isHMRAvailable()) {
		return (import.meta as unknown as Record<string, unknown>).hot as ViteHotContext;
	}
	return undefined;
}
