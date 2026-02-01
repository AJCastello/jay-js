/**
 * @file HMR Runtime for Jay JS
 * @description Main runtime functions for Hot Module Replacement
 */

import type {
	ComponentFunction,
	ComponentOptions,
	ComponentRegistrationData,
	HMRRegistry,
	HMRUpdateResult,
	ViteHotContext,
} from "./types.js";
import {
	createRegistry,
	getComponent as getComponentFromRegistry,
	getComponentInstances,
	registerComponent,
	REGISTRY_KEY,
	REGISTRY_PREV_KEY,
} from "./registry.js";
import { createProxy, updateInstances } from "./proxy.js";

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
	// Check if component already exists in global registry
	const existing = getComponentFromRegistry(id);

	if (existing) {
		// Update existing component
		existing.update(() => component as ComponentFunction);
		existing.signature = options.signature;
		existing.dependencies = options.dependencies;
		existing.location = options.location;

		// Store in module registry for patching
		registry.components.set(id, existing);

		return existing.proxy as ComponentFunction<P>;
	}

	// Create signal-like update mechanism
	let currentComponent = component;
	const listeners = new Set<() => void>();

	const getCurrentComponent = () => currentComponent;
	const setCurrentComponent = (factory: () => ComponentFunction<P>) => {
		currentComponent = factory();
		// Notify all listeners
		for (const listener of listeners) {
			listener();
		}
		// Update DOM instances
		const instances = getComponentInstances(id);
		if (instances.length > 0) {
			updateInstances(id, currentComponent, instances);
		}
	};

	// Create proxy for the component
	const proxy = createProxy(getCurrentComponent, id, options.location);

	// Create registration data
	const registrationData: ComponentRegistrationData<P> = {
		id,
		component,
		proxy,
		update: setCurrentComponent as unknown as (fn: () => ComponentFunction) => void,
		instances: new Set(),
		...options,
	};

	// Register in both module and global registry
	registry.components.set(id, registrationData as ComponentRegistrationData);
	registerComponent(id, registrationData as ComponentRegistrationData);

	return proxy;
}

/**
 * Compares component signatures to determine if update is needed
 */
function hasSignatureChanged<P>(
	oldData: ComponentRegistrationData<P>,
	newData: ComponentRegistrationData<P>,
): boolean {
	// If no signatures, always update
	if (!oldData.signature || !newData.signature) {
		return true;
	}

	// Compare signatures
	if (oldData.signature !== newData.signature) {
		return true;
	}

	// Compare dependencies
	const oldDeps = oldData.dependencies?.() || {};
	const newDeps = newData.dependencies?.() || {};

	const oldKeys = Object.keys(oldDeps);
	const newKeys = Object.keys(newDeps);

	if (oldKeys.length !== newKeys.length) {
		return true;
	}

	for (const key of oldKeys) {
		if (oldDeps[key] !== newDeps[key]) {
			return true;
		}
	}

	return false;
}

/**
 * Patches a component with new version
 */
function patchComponent<P>(
	oldData: ComponentRegistrationData<P>,
	newData: ComponentRegistrationData<P>,
): boolean {
	if (hasSignatureChanged(oldData, newData)) {
		// Update component reference
		oldData.signature = newData.signature;
		oldData.dependencies = newData.dependencies;
		oldData.update(() => newData.component as ComponentFunction);
		return true;
	}

	// Make new data use old proxy
	newData.update(() => oldData.proxy as ComponentFunction);
	return false;
}

/**
 * Patches all components between registries
 */
function patchRegistry(oldRegistry: HMRRegistry, newRegistry: HMRRegistry): HMRUpdateResult {
	const result: HMRUpdateResult = {
		success: true,
		invalidated: false,
		componentsUpdated: [],
	};

	const allIds = new Set([...oldRegistry.components.keys(), ...newRegistry.components.keys()]);

	for (const id of allIds) {
		const oldComponent = oldRegistry.components.get(id);
		const newComponent = newRegistry.components.get(id);

		if (oldComponent && newComponent) {
			// Both exist - patch
			const updated = patchComponent(oldComponent, newComponent);
			if (updated) {
				result.componentsUpdated.push(id);
			}
		} else if (oldComponent && !newComponent) {
			// Component removed - need full reload
			result.invalidated = true;
			result.success = false;
		} else if (!oldComponent && newComponent) {
			// New component - add to old registry
			oldRegistry.components.set(id, newComponent);
		}
	}

	return result;
}

/**
 * Handles HMR refresh from Vite
 */
export function $$refresh(hot: ViteHotContext, registry: HMRRegistry): void {
	if (!hot.data) {
		// First load - just store registry
		hot.accept();
		return;
	}

	const hotData = hot.data as Record<string, HMRRegistry>;

	// Initialize registries in hot data if needed
	if (!hotData[REGISTRY_KEY]) {
		hotData[REGISTRY_KEY] = registry;
	}

	// Store previous for comparison
	hotData[REGISTRY_PREV_KEY] = registry;

	hot.accept((mod) => {
		if (!mod) {
			// Module error - invalidate
			hot.invalidate();
			return;
		}

		const storedRegistry = hotData[REGISTRY_KEY];
		const prevRegistry = hotData[REGISTRY_PREV_KEY];

		if (storedRegistry && prevRegistry) {
			const result = patchRegistry(storedRegistry, prevRegistry);

			if (result.invalidated) {
				console.log("[Jay JS HMR] Component structure changed, reloading page...");
				hot.invalidate();
				return;
			}

			if (result.componentsUpdated.length > 0) {
				console.log(`[Jay JS HMR] Updated ${result.componentsUpdated.length} component(s):`, result.componentsUpdated);
			}
		}
	});

	// Store registry on dispose for next update
	hot.dispose((data) => {
		const d = data as Record<string, HMRRegistry>;
		d[REGISTRY_KEY] = hotData[REGISTRY_KEY] || registry;
	});
}

/**
 * Declines HMR and forces full page reload
 */
export function $$decline(hot: ViteHotContext): void {
	hot.accept(() => {
		hot.invalidate();
	});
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
