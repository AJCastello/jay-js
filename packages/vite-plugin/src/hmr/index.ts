/**
 * @file HMR Module Exports for Jay JS
 * @description Public exports for Hot Module Replacement system
 */

// Types
export type {
	ComponentFunction,
	ComponentOptions,
	ComponentRegistrationData,
	HMRRegistry,
	HMRUpdateResult,
	ViteHotContext,
} from "./types.js";

// Registry
export {
	createRegistry,
	getComponent,
	getComponentIds,
	getComponentInstances,
	getGlobalRegistry,
	hasComponent,
	HMR_COMPONENT_MARKER,
	registerComponent,
	trackInstance,
	unregisterComponent,
} from "./registry.js";

// Proxy
export { createProxy, HMR_DATA_ATTR, HMR_ELEMENT_MARKER, updateInstances } from "./proxy.js";

// Runtime - These are the main functions used by transformed code
export {
	$$component,
	$$decline,
	$$refresh,
	$$registry,
	getHMRContext,
	isHMRAvailable,
} from "./runtime.js";

// Transformer (for plugin use)
export { transformHMR, shouldTransformForHMR } from "./transformer.js";
export type { HMRTransformOptions, HMRTransformResult } from "./transformer.js";
