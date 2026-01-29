/**
 * @jay-js/static - Schema Validators
 *
 * Common Zod validators and utilities for content collections.
 * These helpers simplify common validation patterns.
 */

import { z } from "zod";

/**
 * Create a reference schema to link to entries in another collection.
 *
 * References are resolved at runtime when accessing the entry.
 *
 * @param collectionName - Name of the collection to reference
 * @returns Zod schema for the reference
 *
 * @example Single reference
 * ```typescript
 * const postSchema = z.object({
 *   title: z.string(),
 *   author: reference('authors'),
 * });
 * ```
 *
 * @example Array of references
 * ```typescript
 * const postSchema = z.object({
 *   title: z.string(),
 *   relatedPosts: z.array(reference('blog')).optional(),
 * });
 * ```
 */
export function reference(collectionName: string) {
	return z.object({
		collection: z.literal(collectionName),
		id: z.string(),
	}).describe(`Reference to ${collectionName} collection`);
}

/**
 * Type for a reference value
 */
export type Reference<TCollection extends string = string> = {
	collection: TCollection;
	id: string;
};

/**
 * Common field schemas for content collections
 */
export const fields = {
	/**
	 * Title field - required, non-empty, trimmed
	 */
	title: () => z.string().trim().min(1, "Title is required"),

	/**
	 * Description field - optional, trimmed
	 */
	description: () => z.string().trim().optional(),

	/**
	 * Slug field - lowercase, no spaces, URL-safe
	 */
	slug: () =>
		z.string()
			.trim()
			.toLowerCase()
			.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase with hyphens only")
			.optional(),

	/**
	 * Date field with string coercion
	 */
	date: () => z.coerce.date(),

	/**
	 * Optional date field with string coercion
	 */
	optionalDate: () => z.coerce.date().optional(),

	/**
	 * Draft flag - defaults to false
	 */
	draft: () => z.boolean().default(false),

	/**
	 * Published flag - defaults to true
	 */
	published: () => z.boolean().default(true),

	/**
	 * Tags array - defaults to empty array
	 */
	tags: () => z.array(z.string()).default([]),

	/**
	 * Categories array - defaults to empty array
	 */
	categories: () => z.array(z.string()).default([]),

	/**
	 * Image URL - optional, must be valid URL or path
	 */
	image: () =>
		z.string()
			.refine(
				(val) => val.startsWith("/") || val.startsWith("http://") || val.startsWith("https://"),
				"Image must be an absolute path or URL"
			)
			.optional(),

	/**
	 * Author name - required, non-empty
	 */
	author: () => z.string().trim().min(1, "Author is required"),

	/**
	 * Email field with validation
	 */
	email: () => z.string().email(),

	/**
	 * URL field with validation
	 */
	url: () => z.string().url(),

	/**
	 * Positive integer (e.g., for reading time)
	 */
	positiveInt: () => z.number().int().positive(),

	/**
	 * Order/priority number - defaults to 0
	 */
	order: () => z.number().int().default(0),

	/**
	 * ISO language code (e.g., 'en', 'pt-BR')
	 */
	locale: () =>
		z.string()
			.regex(/^[a-z]{2}(-[A-Z]{2})?$/, "Invalid locale format (expected: en, pt-BR, etc.)")
			.optional(),

	/**
	 * Reading time in minutes
	 */
	readingTime: () =>
		z.object({
			text: z.string(),
			minutes: z.number(),
			time: z.number(),
			words: z.number(),
		}).optional(),

	/**
	 * Social media links object
	 */
	social: () =>
		z.object({
			twitter: z.string().optional(),
			github: z.string().optional(),
			linkedin: z.string().optional(),
			website: z.string().url().optional(),
		}).optional(),

	/**
	 * SEO metadata object
	 */
	seo: () =>
		z.object({
			title: z.string().optional(),
			description: z.string().max(160).optional(),
			keywords: z.array(z.string()).optional(),
			canonical: z.string().url().optional(),
			noIndex: z.boolean().default(false),
			ogImage: z.string().optional(),
		}).optional(),
};

/**
 * Create a schema for blog posts with common fields
 *
 * @param additionalFields - Additional fields to include
 * @returns Zod schema for blog posts
 *
 * @example
 * ```typescript
 * const blogSchema = createBlogSchema({
 *   featured: z.boolean().default(false),
 *   readingTime: z.number().optional(),
 * });
 * ```
 */
export function createBlogSchema<T extends z.ZodRawShape>(
	additionalFields?: T
) {
	const baseSchema = z.object({
		title: fields.title(),
		description: fields.description(),
		pubDate: fields.date(),
		updatedDate: fields.optionalDate(),
		heroImage: fields.image(),
		author: z.string().optional(),
		tags: fields.tags(),
		draft: fields.draft(),
	});

	if (additionalFields) {
		return baseSchema.extend(additionalFields);
	}

	return baseSchema;
}

/**
 * Create a schema for documentation pages
 *
 * @param additionalFields - Additional fields to include
 * @returns Zod schema for docs
 */
export function createDocsSchema<T extends z.ZodRawShape>(
	additionalFields?: T
) {
	const baseSchema = z.object({
		title: fields.title(),
		description: fields.description(),
		order: fields.order(),
		section: z.string().optional(),
		draft: fields.draft(),
	});

	if (additionalFields) {
		return baseSchema.extend(additionalFields);
	}

	return baseSchema;
}

/**
 * Create a schema for authors/team members
 *
 * @param additionalFields - Additional fields to include
 * @returns Zod schema for authors
 */
export function createAuthorSchema<T extends z.ZodRawShape>(
	additionalFields?: T
) {
	const baseSchema = z.object({
		name: z.string().trim().min(1, "Name is required"),
		email: fields.email().optional(),
		bio: z.string().optional(),
		avatar: fields.image(),
		role: z.string().optional(),
		social: fields.social(),
	});

	if (additionalFields) {
		return baseSchema.extend(additionalFields);
	}

	return baseSchema;
}

/**
 * Transform schema that adds computed fields
 *
 * @param schema - Base schema
 * @param computeFields - Function to compute additional fields
 * @returns Schema with computed fields
 *
 * @example
 * ```typescript
 * const postSchema = withComputed(
 *   z.object({ title: z.string(), body: z.string() }),
 *   (data) => ({
 *     slug: data.title.toLowerCase().replace(/\s+/g, '-'),
 *     excerpt: data.body.substring(0, 150) + '...',
 *   })
 * );
 * ```
 */
export function withComputed<
	TSchema extends z.ZodObject<z.ZodRawShape>,
	TComputed extends Record<string, unknown>
>(
	schema: TSchema,
	computeFields: (data: z.infer<TSchema>) => TComputed
): z.ZodEffects<TSchema, z.infer<TSchema> & TComputed> {
	return schema.transform((data) => ({
		...data,
		...computeFields(data),
	}));
}

/**
 * Make all fields in a schema optional
 */
export function partial<T extends z.ZodObject<z.ZodRawShape>>(
	schema: T
): z.ZodObject<{ [K in keyof T["shape"]]: z.ZodOptional<T["shape"][K]> }> {
	return schema.partial() as any;
}

/**
 * Pick specific fields from a schema
 */
export function pick<
	T extends z.ZodObject<z.ZodRawShape>,
	K extends keyof T["shape"]
>(
	schema: T,
	keys: K[]
): z.ZodObject<Pick<T["shape"], K>> {
	const mask: Record<string, true> = {};
	for (const key of keys) {
		mask[key as string] = true;
	}
	return (schema as any).pick(mask) as z.ZodObject<Pick<T["shape"], K>>;
}

/**
 * Omit specific fields from a schema
 */
export function omit<
	T extends z.ZodObject<z.ZodRawShape>,
	K extends keyof T["shape"]
>(
	schema: T,
	keys: K[]
): z.ZodObject<Omit<T["shape"], K>> {
	const mask: Record<string, true> = {};
	for (const key of keys) {
		mask[key as string] = true;
	}
	return (schema as any).omit(mask) as z.ZodObject<Omit<T["shape"], K>>;
}
