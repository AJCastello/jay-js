/**
 * @jay-js/static - Collection Configuration Types
 *
 * Types for defining and configuring content collections.
 */

import type { z } from "zod";
import type { ContentLoader } from "../loaders/base-loader.js";

/**
 * Type of collection
 * - 'content': Markdown/MDX files with frontmatter
 * - 'data': JSON/YAML data files
 */
export type CollectionType = "content" | "data";

/**
 * Configuration for a content collection
 *
 * @template TSchema - Zod schema type for validating entry data
 *
 * @example
 * ```ts
 * const blogCollection: CollectionConfig = {
 *   type: 'content',
 *   schema: z.object({
 *     title: z.string(),
 *     pubDate: z.coerce.date(),
 *   }),
 * };
 * ```
 */
export interface CollectionConfig<TSchema extends z.ZodType = z.ZodType> {
	/**
	 * Type of the collection:
	 * - 'content': Files with frontmatter (MD/MDX)
	 * - 'data': Pure data files (JSON/YAML)
	 */
	type: CollectionType;

	/**
	 * Zod schema for validating frontmatter/data
	 * All entries must conform to this schema
	 */
	schema: TSchema;

	/**
	 * Custom content loader (optional)
	 * Use for custom file types or external sources
	 */
	loader?: ContentLoader;
}

/**
 * Configuration object passed to defineCollection
 */
export interface DefineCollectionConfig<TSchema extends z.ZodType = z.ZodType> {
	/**
	 * Type of the collection
	 * @default 'content'
	 */
	type?: CollectionType;

	/**
	 * Zod schema for validation
	 */
	schema: TSchema;

	/**
	 * Custom loader
	 */
	loader?: ContentLoader;
}
