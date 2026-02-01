/**
 * @file HMR Client Runtime for Jay JS
 * @description Client-side only exports for HMR - NO Babel/Node dependencies
 * This file is imported by transformed code and runs in the browser.
 */

// Types (no runtime code)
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
