/**
 * @jay-js/static - Schema Types
 *
 * Types and utilities for working with Zod schemas in content collections.
 */

import { z } from "zod";

/**
 * Infer the TypeScript type from a Zod schema
 *
 * @template TSchema - Zod schema type
 *
 * @example
 * ```ts
 * const blogSchema = z.object({ title: z.string() });
 * type BlogData = InferSchemaData<typeof blogSchema>;
 * // BlogData = { title: string }
 * ```
 */
export type InferSchemaData<TSchema extends z.ZodType> = z.infer<TSchema>;

/**
 * Type for a Zod object schema used in collections
 */
export type CollectionSchema = z.ZodObject<Record<string, z.ZodType>>;

/**
 * Reference to another collection entry
 * Used for creating relationships between entries
 *
 * @example
 * ```ts
 * const postSchema = z.object({
 *   author: reference('authors'),
 * });
 * ```
 */
export interface EntryReference {
	/** Target collection name */
	collection: string;

	/** ID of the referenced entry */
	id: string;
}

/**
 * Create a Zod schema for referencing entries in another collection
 *
 * @param collectionName - Name of the collection to reference
 * @returns Zod schema for the reference
 *
 * @example
 * ```ts
 * const postSchema = z.object({
 *   title: z.string(),
 *   author: reference('authors'),
 *   relatedPosts: z.array(reference('blog')).optional(),
 * });
 * ```
 */
export const reference = (collectionName: string) =>
	z.object({
		collection: z.literal(collectionName),
		id: z.string(),
	});

/**
 * Common schema fields for content entries
 */
export const commonContentFields = {
	/**
	 * Title field with trimming
	 */
	title: z.string().trim().min(1, "Title is required"),

	/**
	 * Description field with optional max length
	 */
	description: z.string().trim().optional(),

	/**
	 * Date field that coerces strings to Date objects
	 */
	date: z.coerce.date(),

	/**
	 * Draft flag with default false
	 */
	draft: z.boolean().default(false),

	/**
	 * Tags array with default empty
	 */
	tags: z.array(z.string()).default([]),

	/**
	 * Image URL field with URL validation
	 */
	image: z.string().url().optional(),
};

/**
 * Re-export zod for convenience
 * Import from @jay-js/static instead of zod directly
 */
export { z };
