/**
 * @jay-js/static - Collections Module
 *
 * Content Collections API for type-safe content management.
 *
 * @example
 * ```ts
 * // content.config.ts
 * import { defineCollection } from '@jay-js/static';
 * import { z } from 'zod';
 *
 * const blog = defineCollection({
 *   directory: 'content/blog',
 *   schema: z.object({
 *     title: z.string(),
 *     date: z.coerce.date(),
 *   }),
 * });
 *
 * export const collections = { blog };
 * ```
 */

// Core functions
export { defineCollection, defineCollections } from "./define-collection";

// Query functions
export {
	getCollection,
	getCollectionCount,
	getCollectionValues,
	type GetCollectionOptions,
	type GetCollectionGroupedOptions,
	type GroupedCollection,
} from "./get-collection";

export {
	getEntry,
	getEntries,
	hasEntry,
	getAllSlugs,
	resolveReferences,
	type EntryReference,
} from "./get-entry";

// Types
export type {
	CollectionConfig,
	ProcessedCollectionConfig,
	CollectionEntry,
	RenderedContent,
	Heading,
	InferCollectionData,
	InferCollectionEntry,
	CollectionsMap,
	Collections,
} from "./types";
