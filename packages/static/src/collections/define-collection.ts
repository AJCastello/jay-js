/**
 * @jay-js/static - defineCollection
 *
 * Factory function for creating type-safe content collection configurations.
 *
 * @example
 * ```ts
 * import { z } from 'zod';
 * import { defineCollection } from '@jay-js/static';
 *
 * const blog = defineCollection({
 *   directory: 'content/blog',
 *   schema: z.object({
 *     title: z.string(),
 *     date: z.coerce.date(),
 *     draft: z.boolean().default(false),
 *   }),
 * });
 * ```
 */

import type { z } from "zod";
import type { CollectionConfig, ProcessedCollectionConfig } from "./types";

/** Default glob pattern for content files */
const DEFAULT_INCLUDE_PATTERN = "**/*.md";

/** Data file extensions (non-content) */
const DATA_EXTENSIONS = [".json", ".yaml", ".yml"];

/**
 * Determines collection type based on include pattern.
 * - Content collections: markdown/mdx files with body content
 * - Data collections: JSON/YAML files without body content
 */
function inferCollectionType(include: string): "content" | "data" {
	const isDataPattern = DATA_EXTENSIONS.some(
		(ext) => include.includes(ext) || include.endsWith(ext.slice(1)),
	);
	return isDataPattern ? "data" : "content";
}

/**
 * Normalizes the directory path for consistent handling.
 * Removes leading/trailing slashes and normalizes separators.
 */
function normalizeDirectory(directory: string): string {
	return directory
		.replace(/\\/g, "/") // Windows compatibility
		.replace(/^\/+/, "") // Remove leading slashes
		.replace(/\/+$/, ""); // Remove trailing slashes
}

/**
 * Validates the collection configuration.
 * Throws descriptive errors for invalid configurations.
 */
function validateConfig<T>(config: CollectionConfig<T>): void {
	if (!config.directory || typeof config.directory !== "string") {
		throw new Error(
			"[defineCollection] 'directory' is required and must be a non-empty string",
		);
	}

	if (config.directory.trim() === "") {
		throw new Error(
			"[defineCollection] 'directory' cannot be an empty or whitespace-only string",
		);
	}

	if (!config.schema) {
		throw new Error("[defineCollection] 'schema' is required");
	}

	// Validate that schema has parse method (Zod-like interface)
	if (
		typeof config.schema.parse !== "function" &&
		typeof config.schema.safeParse !== "function"
	) {
		throw new Error(
			"[defineCollection] 'schema' must be a Zod schema with parse/safeParse methods",
		);
	}

	if (config.include !== undefined && typeof config.include !== "string") {
		throw new Error(
			"[defineCollection] 'include' must be a string glob pattern",
		);
	}
}

/**
 * Creates a content collection configuration with type-safe schema validation.
 *
 * @param config - Collection configuration object
 * @returns Processed collection configuration ready for the collection system
 *
 * @example
 * ```ts
 * // Basic usage with directory and schema
 * const blog = defineCollection({
 *   directory: 'content/blog',
 *   schema: z.object({
 *     title: z.string(),
 *     date: z.coerce.date(),
 *   }),
 * });
 *
 * // With custom glob pattern
 * const docs = defineCollection({
 *   directory: 'content/docs',
 *   include: '**\/*.mdx',
 *   schema: z.object({
 *     title: z.string(),
 *     order: z.number().optional(),
 *   }),
 * });
 *
 * // Data collection (JSON/YAML)
 * const authors = defineCollection({
 *   directory: 'content/authors',
 *   include: '*.json',
 *   schema: z.object({
 *     name: z.string(),
 *     avatar: z.string().url(),
 *   }),
 * });
 *
 * // Strict validation mode (fails build on validation errors)
 * const strictBlog = defineCollection({
 *   directory: 'content/blog',
 *   strict: true, // or 'strict'
 *   schema: z.object({
 *     title: z.string(),
 *     date: z.coerce.date(),
 *   }),
 * });
 * ```
 */
export function defineCollection<T>(
	config: CollectionConfig<T>,
): ProcessedCollectionConfig<T> {
	// Validate configuration
	validateConfig(config);

	// Resolve include pattern with default
	const include = config.include ?? DEFAULT_INCLUDE_PATTERN;

	// Infer collection type from pattern
	const type = inferCollectionType(include);

	// Normalize directory path
	const directory = normalizeDirectory(config.directory);

	// Resolve validation mode
	const validationMode = resolveValidationMode(config.strict);

	return {
		directory,
		include,
		schema: config.schema,
		type,
		validationMode,
	};
}

/**
 * Resolve the validation mode from the strict option.
 */
function resolveValidationMode(
	strict?: boolean | "strict" | "lenient" | "silent",
): "strict" | "lenient" | "silent" {
	if (strict === true || strict === "strict") {
		return "strict";
	}
	if (strict === "silent") {
		return "silent";
	}
	return "lenient";
}

/**
 * Re-export for convenience - allows defining multiple collections at once.
 *
 * @example
 * ```ts
 * import { defineCollections, z } from '@jay-js/static';
 *
 * export const collections = defineCollections({
 *   blog: {
 *     directory: 'content/blog',
 *     schema: z.object({ title: z.string() }),
 *   },
 *   authors: {
 *     directory: 'content/authors',
 *     include: '*.json',
 *     schema: z.object({ name: z.string() }),
 *   },
 * });
 * ```
 */
export function defineCollections<
	T extends Record<string, CollectionConfig<unknown>>,
>(configs: T): { [K in keyof T]: ProcessedCollectionConfig<unknown> } {
	const result = {} as { [K in keyof T]: ProcessedCollectionConfig<unknown> };

	for (const [name, config] of Object.entries(configs)) {
		result[name as keyof T] = defineCollection(
			config as CollectionConfig<unknown>,
		);
	}

	return result;
}
