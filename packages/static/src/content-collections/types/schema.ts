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
