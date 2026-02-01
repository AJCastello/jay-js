/**
 * @file Vite Plugin for Jay JS
 * @description Official Vite plugin with HMR support for Jay JS framework
 */

import type { Plugin, ResolvedConfig } from "vite";
import type { JayJsPluginOptions, ResolvedJayJsPluginOptions } from "./types.js";
import { transformHMR, shouldTransformForHMR } from "./hmr/transformer.js";

/**
 * Resolves plugin options with defaults
 */
function resolveOptions(options: JayJsPluginOptions, isDev: boolean): ResolvedJayJsPluginOptions {
	return {
		hmr: options.hmr ?? isDev,
		hmrGranular: options.hmrGranular ?? true,
		hmrSourceLocations: options.hmrSourceLocations ?? true,
		include: options.include ?? [/\.[jt]sx?$/],
		exclude: options.exclude ?? [/node_modules/, /\.test\./, /\.spec\./],
	};
}

/**
 * Checks if a file should be processed based on include/exclude patterns
 */
function shouldProcess(id: string, options: ResolvedJayJsPluginOptions): boolean {
	// Check exclusions first
	for (const pattern of options.exclude) {
		if (typeof pattern === "string") {
			if (id.includes(pattern)) return false;
		} else if (pattern.test(id)) {
			return false;
		}
	}

	// Check inclusions
	for (const pattern of options.include) {
		if (typeof pattern === "string") {
			if (id.includes(pattern)) return true;
		} else if (pattern.test(id)) {
			return true;
		}
	}

	return false;
}

/**
 * Creates the Jay JS Vite plugin
 *
 * @example
 * ```js
 * // vite.config.js
 * import { jayJs } from '@jay-js/vite-plugin';
 *
 * export default {
 *   plugins: [jayJs()]
 * }
 * ```
 */
export function jayJs(options: JayJsPluginOptions = {}): Plugin {
	let config: ResolvedConfig;
	let resolvedOptions: ResolvedJayJsPluginOptions;

	return {
		name: "jay-js",
		enforce: "pre",

		configResolved(resolvedConfig) {
			config = resolvedConfig;
			const isDev = resolvedConfig.command === "serve";
			resolvedOptions = resolveOptions(options, isDev);

			if (resolvedOptions.hmr && isDev) {
				console.log("[Jay JS] HMR enabled");
			}
		},

		transform(code, id) {
			// Skip if not in dev mode or HMR disabled
			if (!resolvedOptions.hmr) {
				return null;
			}

			// Check if file should be processed
			if (!shouldProcess(id, resolvedOptions)) {
				return null;
			}

			// Additional check from HMR transformer
			if (!shouldTransformForHMR(id)) {
				return null;
			}

			// Transform for HMR
			const result = transformHMR(code, id, {
				granular: resolvedOptions.hmrGranular,
				sourceLocations: resolvedOptions.hmrSourceLocations,
			});

			if (!result.hasHMR) {
				return null;
			}

			return {
				code: result.code,
				map: result.map,
			};
		},
	};
}

// Re-export types
export type { JayJsPluginOptions, ResolvedJayJsPluginOptions } from "./types.js";
