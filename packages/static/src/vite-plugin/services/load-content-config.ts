/**
 * Content Config Loader
 *
 * Loads and processes the content.config.ts file that defines
 * user collections with automatic TypeScript transpilation.
 *
 * @example
 * ```ts
 * // content.config.ts
 * import { defineCollection, z } from '@jay-js/static';
 *
 * export const collections = {
 *   blog: defineCollection({
 *     directory: 'content/blog',
 *     schema: z.object({
 *       title: z.string(),
 *       date: z.coerce.date(),
 *     }),
 *   }),
 * };
 * ```
 */

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, resolve, dirname, basename } from "node:path";
import { pathToFileURL } from "node:url";
import type { ProcessedCollectionConfig } from "../../collections/types.js";

/**
 * Possible paths for the content config file
 */
const CONFIG_FILE_NAMES = [
	"content.config.ts",
	"content.config.mts",
	"content.config.js",
	"content.config.mjs",
];

/**
 * Alternative search locations for config file
 */
const CONFIG_SEARCH_PATHS = [
	".", // Root
	"src", // Common src directory
	"src/content", // Content directory
];

/**
 * Result of loading the content config
 */
export interface ContentConfigResult {
	/** Path to the loaded config file */
	configPath: string;
	/** Loaded collections map */
	collections: Record<string, ProcessedCollectionConfig>;
	/** Raw module export */
	rawExport: unknown;
	/** Load timestamp */
	loadedAt: number;
}

/**
 * Options for loading content config
 */
export interface LoadContentConfigOptions {
	/** Project root directory */
	root: string;
	/** Custom config path (overrides auto-detection) */
	configPath?: string;
	/** Enable cache busting for HMR */
	bustCache?: boolean;
	/** Silent mode - don't log warnings */
	silent?: boolean;
}

/**
 * Error thrown when config loading fails
 */
export class ContentConfigError extends Error {
	constructor(
		message: string,
		public readonly configPath: string,
		public readonly cause?: Error,
	) {
		super(message);
		this.name = "ContentConfigError";
	}
}

/**
 * Find the content config file in the project.
 *
 * Searches common locations for content.config.ts/js files.
 *
 * @param root - Project root directory
 * @param customPath - Optional custom config path
 * @returns Path to config file or null if not found
 */
export function findContentConfig(
	root: string,
	customPath?: string,
): string | null {
	// If custom path provided, use it directly
	if (customPath) {
		const fullPath = resolve(root, customPath);
		if (existsSync(fullPath)) {
			return fullPath;
		}
		return null;
	}

	// Search in common locations
	for (const searchPath of CONFIG_SEARCH_PATHS) {
		for (const fileName of CONFIG_FILE_NAMES) {
			const configPath = resolve(root, searchPath, fileName);
			if (existsSync(configPath)) {
				return configPath;
			}
		}
	}

	return null;
}

/**
 * Check if a path is a TypeScript file that needs transpilation
 */
function isTypeScriptFile(filePath: string): boolean {
	return filePath.endsWith(".ts") || filePath.endsWith(".mts");
}

/**
 * Transpile TypeScript config using esbuild (via Vite's bundler).
 *
 * For development, we use dynamic imports with cache busting.
 * The file should already be transpiled by Vite's SSR loader.
 */
async function loadConfigModule(
	configPath: string,
	bustCache: boolean = false,
): Promise<unknown> {
	// Use file:// URL for ESM imports
	const fileUrl = pathToFileURL(configPath).href;

	// Add cache busting query for HMR
	const importUrl = bustCache ? `${fileUrl}?t=${Date.now()}` : fileUrl;

	try {
		// Dynamic import - Vite will handle TS transpilation in dev mode
		const module = await import(importUrl);
		return module;
	} catch (error) {
		// If direct import fails for TS, try to provide helpful error
		if (isTypeScriptFile(configPath)) {
			throw new ContentConfigError(
				`Failed to load TypeScript config. Ensure you're running through Vite or have tsx/ts-node configured.\n` +
					`Config path: ${configPath}`,
				configPath,
				error instanceof Error ? error : undefined,
			);
		}
		throw error;
	}
}

/**
 * Extract collections from the loaded module.
 *
 * Supports multiple export formats:
 * - `export const collections = { ... }`
 * - `export default { collections: { ... } }`
 * - `export default { ... }` (direct collection map)
 */
function extractCollections(
	module: unknown,
	configPath: string,
): Record<string, ProcessedCollectionConfig> {
	if (!module || typeof module !== "object") {
		throw new ContentConfigError(
			"Content config must export an object",
			configPath,
		);
	}

	const moduleObj = module as Record<string, unknown>;

	// Check for named export: export const collections = { ... }
	if (moduleObj.collections && typeof moduleObj.collections === "object") {
		return moduleObj.collections as Record<string, ProcessedCollectionConfig>;
	}

	// Check for default export
	if (moduleObj.default && typeof moduleObj.default === "object") {
		const defaultExport = moduleObj.default as Record<string, unknown>;

		// Check: export default { collections: { ... } }
		if (
			defaultExport.collections &&
			typeof defaultExport.collections === "object"
		) {
			return defaultExport.collections as Record<
				string,
				ProcessedCollectionConfig
			>;
		}

		// Check: export default { blog: defineCollection(...), ... }
		// Verify at least one value looks like a ProcessedCollectionConfig
		const values = Object.values(defaultExport);
		if (
			values.length > 0 &&
			values.some((v) => isProcessedCollectionConfig(v))
		) {
			return defaultExport as Record<string, ProcessedCollectionConfig>;
		}
	}

	throw new ContentConfigError(
		"Content config must export a 'collections' object.\n" +
			"Expected format:\n" +
			"  export const collections = { ... }\n" +
			"  or\n" +
			"  export default { collections: { ... } }",
		configPath,
	);
}

/**
 * Type guard to check if a value looks like a ProcessedCollectionConfig
 */
function isProcessedCollectionConfig(value: unknown): boolean {
	if (!value || typeof value !== "object") {
		return false;
	}

	const obj = value as Record<string, unknown>;

	// Must have directory and schema
	return (
		typeof obj.directory === "string" &&
		obj.schema !== undefined &&
		typeof obj.schema === "object"
	);
}

/**
 * Load and parse the content.config.ts file.
 *
 * This function:
 * 1. Finds the config file in the project
 * 2. Loads it via dynamic import (with TS transpilation via Vite)
 * 3. Extracts and validates the collections export
 * 4. Returns the processed collections
 *
 * @param options - Load options
 * @returns Loaded config result or null if not found
 *
 * @example
 * ```ts
 * const result = await loadContentConfig({ root: process.cwd() });
 * if (result) {
 *   console.log('Loaded collections:', Object.keys(result.collections));
 * }
 * ```
 */
export async function loadContentConfig(
	options: LoadContentConfigOptions,
): Promise<ContentConfigResult | null> {
	const { root, configPath: customPath, bustCache = false, silent = false } = options;

	// Find config file
	const configPath = findContentConfig(root, customPath);

	if (!configPath) {
		if (!silent) {
			console.log(
				"[jay-js/static] No content.config.ts found. Collections API disabled.",
			);
		}
		return null;
	}

	try {
		// Load the module
		const rawModule = await loadConfigModule(configPath, bustCache);

		// Extract collections
		const collections = extractCollections(rawModule, configPath);

		// Log success
		if (!silent) {
			const collectionNames = Object.keys(collections);
			console.log(
				`[jay-js/static] Loaded content config: ${configPath}`,
			);
			console.log(
				`[jay-js/static] Collections: ${collectionNames.join(", ") || "(none)"}`,
			);
		}

		return {
			configPath,
			collections,
			rawExport: rawModule,
			loadedAt: Date.now(),
		};
	} catch (error) {
		if (error instanceof ContentConfigError) {
			throw error;
		}

		throw new ContentConfigError(
			`Failed to load content config: ${error instanceof Error ? error.message : String(error)}`,
			configPath,
			error instanceof Error ? error : undefined,
		);
	}
}

/**
 * Check if a file path matches the content config pattern
 */
export function isContentConfigFile(filePath: string): boolean {
	const fileName = basename(filePath);
	return CONFIG_FILE_NAMES.includes(fileName);
}

/**
 * Get the expected config file path for a given root
 */
export function getDefaultConfigPath(root: string): string {
	return join(root, "content.config.ts");
}
