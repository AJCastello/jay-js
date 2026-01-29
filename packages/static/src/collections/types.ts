/**
 * @jay-js/static - Collections Types
 *
 * TypeScript types for Content Collections configuration and entries.
 */

import type { z } from "zod";

/**
 * Configuration for a content collection.
 *
 * @template T - The inferred type from the Zod schema
 *
 * @example
 * ```ts
 * const blogConfig: CollectionConfig<BlogSchema> = {
 *   directory: 'content/blog',
 *   schema: z.object({
 *     title: z.string(),
 *     date: z.coerce.date(),
 *   }),
 * };
 * ```
 */
export interface CollectionConfig<T = unknown> {
	/**
	 * Directory path relative to project root where content files are located.
	 * This is where the collection scanner will look for markdown/data files.
	 *
	 * @example 'content/blog' or 'src/content/system'
	 */
	directory: string;

	/**
	 * Glob pattern for matching files within the directory.
	 * @default '**\/*.md'
	 */
	include?: string;

	/**
	 * Zod schema for validating frontmatter/data.
	 * All entries must conform to this schema.
	 */
	schema: z.ZodType<T>;

	/**
	 * Validation mode for this collection.
	 *
	 * - 'strict': Throw error and fail build on validation errors
	 * - 'lenient': Log warnings but continue with invalid entries (default)
	 * - 'silent': Continue without logging validation errors
	 *
	 * @default 'lenient'
	 */
	strict?: boolean | "strict" | "lenient" | "silent";
}

/**
 * Internal representation of a processed collection configuration.
 * Used after defineCollection processes the user config.
 */
export interface ProcessedCollectionConfig<T = unknown> {
	/** Directory path */
	directory: string;

	/** Resolved glob pattern */
	include: string;

	/** Zod schema */
	schema: z.ZodType<T>;

	/** Whether this is a content or data collection (inferred from include pattern) */
	type: "content" | "data";

	/**
	 * Validation mode for this collection.
	 * @default 'lenient'
	 */
	validationMode?: "strict" | "lenient" | "silent";
}

/**
 * A single entry from a content collection.
 *
 * @template T - The validated data type from the schema
 */
export interface CollectionEntry<T = unknown> {
	/** Unique identifier based on file path */
	id: string;

	/** URL-friendly slug derived from filename/path */
	slug: string;

	/** Absolute file path */
	filePath: string;

	/** Validated frontmatter/data */
	data: T;

	/** Raw markdown content (without frontmatter) - only for content collections */
	body: string;

	/**
	 * Render the markdown content to HTML.
	 * Only available for content collections (.md/.mdx files).
	 */
	render(): Promise<RenderedContent>;
}

/**
 * Result of rendering a content entry.
 */
export interface RenderedContent {
	/** Rendered HTML content */
	html: string;

	/** Extracted headings for TOC generation */
	headings: Heading[];
}

/**
 * A heading extracted from rendered content.
 */
export interface Heading {
	/** Heading depth (1-6) */
	depth: 1 | 2 | 3 | 4 | 5 | 6;

	/** URL-friendly slug */
	slug: string;

	/** Text content */
	text: string;
}

/**
 * Type helper to infer the data type from a CollectionConfig.
 *
 * @example
 * ```ts
 * const blogConfig = defineCollection({
 *   directory: 'content/blog',
 *   schema: z.object({ title: z.string() }),
 * });
 *
 * type BlogData = InferCollectionData<typeof blogConfig>;
 * // BlogData = { title: string }
 * ```
 */
export type InferCollectionData<TConfig> = TConfig extends CollectionConfig<
	infer T
>
	? T
	: never;

/**
 * Type helper to get the entry type for a collection.
 */
export type InferCollectionEntry<TConfig> = TConfig extends CollectionConfig<
	infer T
>
	? CollectionEntry<T>
	: never;

/**
 * Map of collection names to their configurations.
 * Used in content.config.ts exports.
 *
 * @example
 * ```ts
 * export const collections: CollectionsMap = {
 *   blog: blogCollection,
 *   authors: authorsCollection,
 * };
 * ```
 */
export type CollectionsMap = Record<string, CollectionConfig<unknown>>;

/**
 * Global collections registry type.
 * Extended by generated types for type-safe getCollection/getEntry.
 */
export interface Collections {}
