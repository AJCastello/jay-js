/**
 * @file HMR Registry for Jay JS
 * @description Global registry that tracks all HMR-enabled components
 */

import type { ComponentRegistrationData, HMRRegistry } from "./types.js";

/** Symbol to identify HMR-wrapped components */
export const HMR_COMPONENT_MARKER = Symbol.for("jayjs-hmr-component");

/** Registry key for persisting between updates */
const REGISTRY_KEY = "jayjs-hmr";
const REGISTRY_PREV_KEY = "jayjs-hmr-prev";

/** Map of element IDs to actual elements for instance tracking */
const elementMap = new Map<string, HTMLElement>();
let elementIdCounter = 0;

/**
 * Creates a new empty HMR registry
 */
export function createRegistry(): HMRRegistry {
	return {
		components: new Map(),
	};
}

/**
 * Global registry instance
 * This is kept separate from module scope to survive HMR updates
 */
let globalRegistry: HMRRegistry | null = null;

/**
 * Gets or creates the global registry
 */
export function getGlobalRegistry(): HMRRegistry {
	if (!globalRegistry) {
		// Check if registry exists on window (for persistence)
		const win = window as unknown as Record<string, unknown>;
		if (typeof window !== "undefined" && win.__JAYJS_HMR_REGISTRY__) {
			globalRegistry = win.__JAYJS_HMR_REGISTRY__ as HMRRegistry;
		} else {
			globalRegistry = createRegistry();
			if (typeof window !== "undefined") {
				win.__JAYJS_HMR_REGISTRY__ = globalRegistry;
			}
		}
	}
	return globalRegistry;
}

/**
 * Gets a component from the registry
 */
export function getComponent(id: string): ComponentRegistrationData | undefined {
	return getGlobalRegistry().components.get(id);
}

/**
 * Checks if a component is registered
 */
export function hasComponent(id: string): boolean {
	return getGlobalRegistry().components.has(id);
}

/**
 * Registers a component in the registry
 */
export function registerComponent<P>(id: string, data: ComponentRegistrationData<P>): void {
	getGlobalRegistry().components.set(id, data as ComponentRegistrationData);
}

/**
 * Removes a component from the registry
 */
export function unregisterComponent(id: string): boolean {
	return getGlobalRegistry().components.delete(id);
}

/**
 * Gets all registered component IDs
 */
export function getComponentIds(): string[] {
	return Array.from(getGlobalRegistry().components.keys());
}

/**
 * Cleans up instances that have been garbage collected
 */
export function cleanupInstances(id: string): void {
	const component = getComponent(id);
	if (!component) return;

	const validInstances = new Set<string>();
	for (const elId of component.instances) {
		const el = elementMap.get(elId);
		if (el && el.isConnected) {
			validInstances.add(elId);
		} else {
			elementMap.delete(elId);
		}
	}
	component.instances = validInstances;
}

/**
 * Gets all live instances of a component
 */
export function getComponentInstances(id: string): HTMLElement[] {
	const component = getComponent(id);
	if (!component) return [];

	const instances: HTMLElement[] = [];
	for (const elId of component.instances) {
		const el = elementMap.get(elId);
		if (el && el.isConnected) {
			instances.push(el);
		}
	}
	return instances;
}

/**
 * Adds an instance to a component's instance tracking
 */
export function trackInstance(id: string, element: HTMLElement): void {
	const component = getComponent(id);
	if (!component) return;

	// Clean up old instances first
	cleanupInstances(id);

	// Generate a unique ID for this element
	const elementId = `el_${++elementIdCounter}`;
	elementMap.set(elementId, element);
	component.instances.add(elementId);
}

/**
 * Registry keys for HMR data persistence
 */
export { REGISTRY_KEY, REGISTRY_PREV_KEY };
