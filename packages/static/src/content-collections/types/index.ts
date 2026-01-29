/**
 * @jay-js/static - Content Collections API
 *
 * Type definitions for the Content Collections API.
 * These types provide type-safe access to content collections.
 */

export type { CollectionConfig, CollectionType } from "./collection.js";
export type {
	CollectionEntry,
	ContentCollectionEntry,
	DataCollectionEntry,
	RenderedContent,
	Heading,
	CollectionFilterFn,
	CollectionsMap,
} from "./entry.js";
export type { InferSchemaData, CollectionSchema, EntryReference } from "./schema.js";
export type {
	JayJsStaticPluginOptions,
	RawCollectionEntry,
	CollectionScanResult,
	CollectionError,
	CollectionCache,
} from "./internal.js";
