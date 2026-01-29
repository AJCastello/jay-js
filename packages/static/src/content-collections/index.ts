/**
 * @jay-js/static - Content Collections API
 *
 * A type-safe content collections system inspired by Astro Content Collections.
 * Provides schema validation with Zod and virtual modules for optimal DX.
 *
 * @example
 * ```ts
 * // src/content/config.ts
 * import { defineCollection, z } from '@jay-js/static';
 *
 * const blog = defineCollection({
 *   type: 'content',
 *   schema: z.object({
 *     title: z.string(),
 *     pubDate: z.coerce.date(),
 *     draft: z.boolean().default(false),
 *   }),
 * });
 *
 * export const collections = { blog };
 * ```
 *
 * @example
 * ```ts
 * // src/pages/blog.tsx
 * import { getCollection, getEntry } from '@jay-js/static';
 *
 * const posts = await getCollection('blog', ({ data }) => !data.draft);
 * const post = await getEntry('blog', 'my-first-post');
 * ```
 *
 * @packageDocumentation
 */

// Re-export Zod for convenience
export { z } from "zod";

// Schema - defineCollection and validation
export {
	defineCollection,
	validateEntryData,
	preprocessFrontmatter,
	CollectionValidationError,
} from "./schema/define-collection.js";

export type {
	ValidationOptions,
	FormattedIssue,
} from "./schema/define-collection.js";

// Schema validators and helpers
export {
	reference,
	fields,
	createBlogSchema,
	createDocsSchema,
	createAuthorSchema,
	withComputed,
	partial,
	pick,
	omit,
} from "./schema/validators.js";

export type { Reference } from "./schema/validators.js";

// Public types
export type {
	// Collection configuration
	CollectionConfig,
	CollectionType,
	DefineCollectionConfig,
} from "./types/collection.js";

export type {
	// Entry types
	CollectionEntry,
	ContentCollectionEntry,
	DataCollectionEntry,
	RenderedContent,
	Heading,
	CollectionFilterFn,
	CollectionsMap,
	InferCollectionData,
	InferCollectionEntry,
} from "./types/entry.js";

export type {
	// Schema types
	InferSchemaData,
	CollectionSchema,
	EntryReference,
} from "./types/schema.js";

// Loader interface for custom loaders
export type { ContentLoader, LoaderConfig, LoadResult, WatchEvent } from "./loaders/base-loader.js";
export { BaseLoader } from "./loaders/base-loader.js";

// Built-in loaders
export {
	MarkdownLoader,
	createMarkdownLoader,
	markdownLoader,
	JsonLoader,
	createJsonLoader,
	createDataLoader,
	jsonLoader,
	dataLoader,
} from "./loaders/index.js";

export type {
	MarkdownLoaderConfig,
	MarkdownHeading,
	ParsedMarkdown,
	JsonLoaderConfig,
} from "./loaders/index.js";

// Note: The following functions will be implemented in subsequent tasks:
// - getCollection() - Task 4
// - getEntry() - Task 4
// - render() - Task 4

/**
 * Placeholder for getCollection - will be implemented in Task 4
 *
 * Gets all entries from a collection, optionally filtered.
 *
 * @param collection - Collection name
 * @param filter - Optional filter function
 * @returns Array of collection entries
 */
export async function getCollection<TData = Record<string, unknown>>(
	_collection: string,
	_filter?: (entry: import("./types/entry.js").CollectionEntry<TData>) => boolean | Promise<boolean>
): Promise<import("./types/entry.js").CollectionEntry<TData>[]> {
	throw new Error(
		"getCollection is not yet implemented. This will be available after completing Task 4."
	);
}

/**
 * Placeholder for getEntry - will be implemented in Task 4
 *
 * Gets a single entry from a collection by slug/id.
 *
 * @param collection - Collection name
 * @param slug - Entry slug or ID
 * @returns Collection entry or undefined
 */
export async function getEntry<TData = Record<string, unknown>>(
	_collection: string,
	_slug: string
): Promise<import("./types/entry.js").CollectionEntry<TData> | undefined> {
	throw new Error(
		"getEntry is not yet implemented. This will be available after completing Task 4."
	);
}
