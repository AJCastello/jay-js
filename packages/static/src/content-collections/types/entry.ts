/**
 * @jay-js/static - Collection Entry Types
 *
 * Types for collection entries and their data.
 */

import type { z } from "zod";
import type { CollectionConfig } from "./collection.js";

/**
 * A heading extracted from rendered content
 */
export interface Heading {
	/** Heading depth (1-6) */
	depth: 1 | 2 | 3 | 4 | 5 | 6;

	/** URL-friendly slug for the heading */
	slug: string;

	/** Text content of the heading */
	text: string;
}

/**
 * Result of rendering a content entry
 */
export interface RenderedContent {
	/** Rendered HTML content */
	html: string;

	/** Extracted headings for TOC generation */
	headings: Heading[];

	/** Additional frontmatter added by remark plugins */
	remarkPluginFrontmatter?: Record<string, unknown>;
}

/**
 * Base collection entry interface
 */
interface BaseCollectionEntry<TData = Record<string, unknown>> {
	/** Unique identifier based on file path */
	id: string;

	/** Name of the collection this entry belongs to */
	collection: string;

	/** Validated data from frontmatter or file content */
	data: TData;
}

/**
 * Entry from a content collection (MD/MDX files)
 *
 * @template TData - Type of the validated frontmatter data
 *
 * @example
 * ```ts
 * const post: ContentCollectionEntry<BlogSchema> = {
 *   id: 'my-post',
 *   slug: 'my-post',
 *   body: '# Hello World\n...',
 *   collection: 'blog',
 *   data: { title: 'My Post', pubDate: new Date() },
 *   render: async () => ({ html: '<h1>Hello World</h1>', headings: [] }),
 * };
 * ```
 */
export interface ContentCollectionEntry<TData = Record<string, unknown>>
	extends BaseCollectionEntry<TData> {
	/** URL-friendly slug derived from filename */
	slug: string;

	/** Raw content without frontmatter */
	body: string;

	/**
	 * Render the content to HTML
	 * @returns Rendered HTML and extracted headings
	 */
	render(): Promise<RenderedContent>;
}

/**
 * Entry from a data collection (JSON/YAML files)
 *
 * @template TData - Type of the validated data
 *
 * @example
 * ```ts
 * const author: DataCollectionEntry<AuthorSchema> = {
 *   id: 'john-doe',
 *   slug: 'john-doe',
 *   collection: 'authors',
 *   data: { name: 'John Doe', email: 'john@example.com' },
 * };
 * ```
 */
export interface DataCollectionEntry<TData = Record<string, unknown>>
	extends BaseCollectionEntry<TData> {
	/** URL-friendly slug derived from filename */
	slug: string;
}

/**
 * Union type for any collection entry
 */
export type CollectionEntry<TData = Record<string, unknown>> =
	| ContentCollectionEntry<TData>
	| DataCollectionEntry<TData>;

/**
 * Filter function for getCollection
 *
 * @template TEntry - Type of collection entry
 *
 * @example
 * ```ts
 * const filter: CollectionFilterFn<ContentCollectionEntry<BlogSchema>> = (entry) => {
 *   return !entry.data.draft;
 * };
 * ```
 */
export type CollectionFilterFn<TEntry> = (entry: TEntry) => boolean | Promise<boolean>;

/**
 * Map of collection names to their configurations
 * Exported from content/config.ts
 *
 * @example
 * ```ts
 * export const collections: CollectionsMap = {
 *   blog: blogCollection,
 *   authors: authorsCollection,
 * };
 * ```
 */
export type CollectionsMap = Record<string, CollectionConfig>;

/**
 * Helper type to extract data type from a collection config
 */
export type InferCollectionData<TConfig extends CollectionConfig> =
	TConfig extends CollectionConfig<infer TSchema>
		? TSchema extends z.ZodType
			? z.infer<TSchema>
			: never
		: never;

/**
 * Helper type to get entry type for a collection
 */
export type InferCollectionEntry<TConfig extends CollectionConfig> =
	TConfig["type"] extends "content"
		? ContentCollectionEntry<InferCollectionData<TConfig>>
		: DataCollectionEntry<InferCollectionData<TConfig>>;
