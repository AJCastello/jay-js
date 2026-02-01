/**
 * @file Vite Plugin Types for Jay JS
 * @description Configuration types for the Vite plugin
 */

/**
 * Options for the Jay JS Vite plugin
 */
export interface JayJsPluginOptions {
	/**
	 * Enable HMR (Hot Module Replacement) support
	 * @default true in development, false in production
	 */
	hmr?: boolean;

	/**
	 * Enable granular HMR based on component signature
	 * When enabled, only components with actual code changes will be updated
	 * @default true
	 */
	hmrGranular?: boolean;

	/**
	 * Include source locations in HMR data for debugging
	 * @default true
	 */
	hmrSourceLocations?: boolean;

	/**
	 * File patterns to include for transformation
	 * @default [/\.[jt]sx?$/]
	 */
	include?: (string | RegExp)[];

	/**
	 * File patterns to exclude from transformation
	 * @default [/node_modules/, /\.test\./, /\.spec\./]
	 */
	exclude?: (string | RegExp)[];
}

/**
 * Resolved plugin options with defaults applied
 */
export interface ResolvedJayJsPluginOptions {
	hmr: boolean;
	hmrGranular: boolean;
	hmrSourceLocations: boolean;
	include: (string | RegExp)[];
	exclude: (string | RegExp)[];
}
