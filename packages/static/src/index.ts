/**
 * @AJCastello/jay-js-static
 *
 * Content Collections API for static site generation with Vite.
 *
 * @example
 * // content.config.ts
 * import { defineCollection, z } from '@AJCastello/jay-js-static';
 *
 * const blog = defineCollection({
 *   directory: './src/content/blog',
 *   schema: z.object({
 *     title: z.string(),
 *     date: z.coerce.date(),
 *   })
 * });
 *
 * export default { collections: { blog } };
 *
 * @example
 * // Using collections
 * import { getCollection, getEntry } from 'virtual:collections/blog';
 *
 * const posts = getCollection();
 * const post = getEntry('my-post');
 */

// Re-export Zod for schema definitions
export { z } from "zod";

// Vite Plugin exports (for backward compatibility)
export * from "./vite-plugin/index.js";

// Collections API (defineCollection with directory field)
export * from "./collections/index.js";

// Legacy Content Collections API (deprecated - use collections instead)
// Note: Selective re-export to avoid naming conflicts with ./collections
export {
	// Schema
	validateEntryData,
	preprocessFrontmatter,
	CollectionValidationError,
	// Validators
	reference,
	fields,
	createBlogSchema,
	createDocsSchema,
	createAuthorSchema,
	withComputed,
	partial,
	pick,
	omit,
	// Loaders
	BaseLoader,
	MarkdownLoader,
	createMarkdownLoader,
	markdownLoader,
	JsonLoader,
	createJsonLoader,
	createDataLoader,
	jsonLoader,
	dataLoader,
} from "./content-collections/index.js";

// Re-export types from content-collections that don't conflict
export type {
	FormattedIssue,
	Reference,
	CollectionType,
	DefineCollectionConfig,
	ContentCollectionEntry,
	DataCollectionEntry,
	CollectionFilterFn,
	InferSchemaData,
	CollectionSchema,
	ContentLoader,
	LoaderConfig,
	LoadResult,
	WatchEvent,
	MarkdownLoaderConfig,
	MarkdownHeading,
	ParsedMarkdown,
	JsonLoaderConfig,
} from "./content-collections/index.js";

