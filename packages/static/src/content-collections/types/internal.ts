/**
 * @jay-js/static - Internal Types
 *
 * Types used internally by the content collections system.
 * These are not part of the public API.
 */

import type { z } from "zod";
import type { CollectionEntry, ContentCollectionEntry, DataCollectionEntry } from "./entry.js";

/**
 * Configuration options for the Jay JS Static Vite plugin
 */
export interface JayJsStaticPluginOptions {
	/**
	 * Path to the content directory
	 * @default 'src/content'
	 */
	contentPath?: string;

	/**
	 * Enable automatic TypeScript type generation
	 * @default true
	 */
	generateTypes?: boolean;

	/**
	 * Output path for generated types
	 * @default '.jay-js/types.d.ts'
	 */
	typesOutput?: string;

	/**
	 * Enable strict mode (fail on validation errors)
	 * @default true in production, false in development
	 */
	strict?: boolean;
}

/**
 * Raw entry data before schema validation
 */
export interface RawCollectionEntry {
	/** Unique ID derived from file path */
	id: string;

	/** URL-friendly slug */
	slug: string;

	/** Collection name */
	collection: string;

	/** Absolute file path */
	filePath: string;

	/** Raw content body (without frontmatter), undefined for data collections */
	body?: string;

	/** Raw frontmatter data before validation */
	rawData: Record<string, unknown>;

	/** File extension (optional, derived from filePath if not provided) */
	extension?: string;

	/** Last modified timestamp (optional) */
	modifiedTime?: number;

	/** Internal metadata */
	_internal?: {
		/** Extracted headings from markdown */
		headings?: Array<{ depth: number; slug: string; text: string }>;
		/** Raw file content for reference */
		rawContent?: string;
	};
}

/**
 * Result of scanning a collection directory
 */
export interface CollectionScanResult {
	/** Collection name */
	name: string;

	/** Collection type */
	type: "content" | "data";

	/** Raw entries found */
	entries: RawCollectionEntry[];

	/** Validation and parsing errors */
	errors: CollectionError[];

	/** Directory path */
	directory: string;
}

/**
 * Error encountered during collection processing
 */
export interface CollectionError {
	/** Type of error */
	type: "schema_validation" | "parse_error" | "file_not_found" | "config_error";

	/** ID of the entry with the error */
	entryId: string;

	/** Human-readable error message */
	message: string;

	/** File path where error occurred */
	filePath?: string;

	/** Zod validation error details */
	zodError?: z.ZodError;

	/** Stack trace for debugging */
	stack?: string;
}

/**
 * In-memory cache for collection entries
 */
export interface CollectionCache {
	/**
	 * Map of collection name to entries map
	 * entries[collectionName][entryId] = entry
	 */
	entries: Map<string, Map<string, ContentCollectionEntry | DataCollectionEntry>>;

	/**
	 * Last modified timestamps for cache invalidation
	 * Key: file path, Value: mtime
	 */
	lastModified: Map<string, number>;

	/**
	 * Collection configurations loaded from config.ts
	 */
	configs: Map<string, CollectionConfig>;

	/**
	 * Whether the cache is initialized
	 */
	initialized: boolean;
}

/**
 * Internal collection config with resolved values
 */
interface CollectionConfig {
	type: "content" | "data";
	schema: z.ZodType;
	directory: string;
}

/**
 * Virtual module IDs used by the plugin
 */
export const VIRTUAL_MODULE_IDS = {
	/** Configuration module */
	CONFIG: "virtual:content/config",

	/** Types module */
	TYPES: "virtual:content/types",

	/** Collection prefix */
	COLLECTION_PREFIX: "virtual:content/",

	/** Resolved prefix (Vite convention) */
	RESOLVED_PREFIX: "\0virtual:content/",
} as const;

/**
 * File extensions supported by content collections
 */
export const SUPPORTED_EXTENSIONS = {
	content: [".md", ".mdx"],
	data: [".json", ".yaml", ".yml"],
} as const;

/**
 * HMR event types for content collections
 */
export type HMREventType =
	| "entry:added"
	| "entry:updated"
	| "entry:deleted"
	| "collection:invalidated"
	| "config:changed";

/**
 * HMR event payload
 */
export interface HMREvent {
	type: HMREventType;
	collection: string;
	entryId?: string;
	filePath: string;
	timestamp: number;
}
