/**
 * @file Main exports for @jay-js/vite-plugin
 * @description Official Vite plugin for Jay JS framework
 */

// Main plugin
export { jayJs } from "./plugin.js";
export type { JayJsPluginOptions, ResolvedJayJsPluginOptions } from "./types.js";

// HMR utilities (for advanced usage)
export {
	transformHMR,
	shouldTransformForHMR,
} from "./hmr/transformer.js";
export type { HMRTransformOptions, HMRTransformResult } from "./hmr/transformer.js";
