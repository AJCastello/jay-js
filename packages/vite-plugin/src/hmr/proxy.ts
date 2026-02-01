/**
 * @file HMR Proxy for Jay JS
 * @description Creates proxy components that can be hot-swapped at runtime
 */

import type { ComponentFunction } from "./types.js";
import { HMR_COMPONENT_MARKER, trackInstance } from "./registry.js";

/**
 * Symbol to mark an element as HMR-enabled
 */
export const HMR_ELEMENT_MARKER = Symbol.for("jayjs-hmr-element");

/**
 * Data attribute for HMR component identification
 */
export const HMR_DATA_ATTR = "data-jayjs-hmr-id";

/**
 * Creates a proxy component that can be hot-replaced
 *
 * @param source - Accessor function that returns the current component
 * @param id - Unique component identifier
 * @param location - Source file location for debugging
 * @returns A proxy component function
 */
export function createProxy<P>(
	source: () => ComponentFunction<P>,
	id: string,
	location?: string,
): ComponentFunction<P> {
	const proxyName = `[HMR]${id}`;

	/**
	 * HMR Component wrapper that delegates to the current component version
	 */
	function HMRComponent(props: P): HTMLElement | Promise<HTMLElement> {
		const currentComponent = source();
		const result = currentComponent(props);

		// Handle both sync and async components
		if (result instanceof Promise) {
			return result.then((element) => {
				wrapElement(element, id);
				return element;
			});
		}

		wrapElement(result, id);
		return result;
	}

	// Set component metadata
	Object.defineProperty(HMRComponent, "name", {
		value: proxyName,
		writable: false,
		enumerable: false,
		configurable: true,
	});

	Object.defineProperty(HMRComponent, HMR_COMPONENT_MARKER, {
		value: true,
		writable: false,
		enumerable: false,
		configurable: true,
	});

	if (location) {
		Object.defineProperty(HMRComponent, "location", {
			value: location,
			writable: false,
			enumerable: false,
			configurable: true,
		});
	}

	// Create a Proxy that always delegates to the current version
	return new Proxy(HMRComponent as ComponentFunction<P>, {
		get(target, property) {
			// Keep proxy-specific properties
			if (property === "name" || property === "location" || property === HMR_COMPONENT_MARKER) {
				return (target as unknown as Record<string | symbol, unknown>)[property];
			}
			// Delegate other properties to current component
			const currentComponent = source();
			return (currentComponent as unknown as Record<string | symbol, unknown>)[property];
		},
		set(target, property, value) {
			const currentComponent = source();
			(currentComponent as unknown as Record<string | symbol, unknown>)[property] = value;
			return true;
		},
		apply(target, thisArg, argArray) {
			return HMRComponent(argArray[0] as P);
		},
	});
}

/**
 * Wraps an element with HMR tracking
 */
function wrapElement(element: HTMLElement, componentId: string): void {
	if (!element || !(element instanceof HTMLElement)) return;

	// Mark element for HMR
	(element as unknown as Record<string | symbol, unknown>)[HMR_ELEMENT_MARKER] = componentId;

	// Add data attribute for CSS-based identification
	element.setAttribute(HMR_DATA_ATTR, componentId);

	// Track the instance
	trackInstance(componentId, element);
}

/**
 * Updates all instances of a component in the DOM
 *
 * @param id - Component ID
 * @param newComponent - New component function
 * @param instances - List of current instances
 */
export function updateInstances<P>(
	id: string,
	newComponent: ComponentFunction<P>,
	instances: HTMLElement[],
): void {
	for (const instance of instances) {
		try {
			// Get the original props if stored
			const props = (instance as unknown as Record<string, unknown>).__jayjs_props__ || {};

			// Create new element
			const newElement = newComponent(props as P);

			if (newElement instanceof Promise) {
				newElement.then((el) => {
					replaceElement(instance, el, id);
				});
			} else {
				replaceElement(instance, newElement, id);
			}
		} catch (error) {
			console.error(`[Jay JS HMR] Failed to update component instance ${id}:`, error);
		}
	}
}

/**
 * Replaces an element in the DOM while preserving HMR tracking
 */
function replaceElement(oldElement: HTMLElement, newElement: HTMLElement, componentId: string): void {
	if (!oldElement.parentNode) return;

	// Wrap the new element
	wrapElement(newElement, componentId);

	// Copy any important state
	copyElementState(oldElement, newElement);

	// Replace in DOM
	oldElement.replaceWith(newElement);

	console.log(`[Jay JS HMR] Updated component: ${componentId}`);
}

/**
 * Copies relevant state from old element to new element
 */
function copyElementState(oldElement: HTMLElement, newElement: HTMLElement): void {
	// Preserve focus state
	if (document.activeElement === oldElement) {
		// Try to focus the new element or find a focusable child
		if (newElement.tabIndex >= 0) {
			setTimeout(() => newElement.focus(), 0);
		}
	}

	// Preserve scroll position for scrollable elements
	if (oldElement.scrollTop !== 0 || oldElement.scrollLeft !== 0) {
		newElement.scrollTop = oldElement.scrollTop;
		newElement.scrollLeft = oldElement.scrollLeft;
	}
}
