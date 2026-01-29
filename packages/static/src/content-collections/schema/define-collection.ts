/**
 * @jay-js/static - Define Collection
 *
 * Core function for defining content collections with Zod schema validation.
 * Provides type-safe content handling with automatic TypeScript inference.
 */

import { z } from "zod";
import type { CollectionConfig, CollectionType, DefineCollectionConfig } from "../types/collection.js";
import type { ContentLoader } from "../loaders/base-loader.js";

/**
 * Define a content collection with a Zod schema for validation.
 *
 * This function creates a collection configuration that specifies:
 * - The type of content ('content' for MD/MDX, 'data' for JSON/YAML)
 * - A Zod schema for validating entry data
 * - Optional custom loader for non-standard content sources
 *
 * @template TSchema - Zod schema type that defines the shape of entry data
 *
 * @param config - Collection configuration object
 * @param config.type - Type of collection ('content' | 'data'), defaults to 'content'
 * @param config.schema - Zod schema for validating frontmatter/data
 * @param config.loader - Optional custom content loader
 *
 * @returns A frozen CollectionConfig object for use with getCollection/getEntry
 *
 * @example Basic blog collection
 * ```typescript
 * import { defineCollection, z } from '@jay-js/static';
 *
 * const blog = defineCollection({
 *   type: 'content',
 *   schema: z.object({
 *     title: z.string(),
 *     description: z.string().optional(),
 *     pubDate: z.coerce.date(),
 *     updatedDate: z.coerce.date().optional(),
 *     heroImage: z.string().optional(),
 *     tags: z.array(z.string()).default([]),
 *     draft: z.boolean().default(false),
 *   }),
 * });
 *
 * export const collections = { blog };
 * ```
 *
 * @example Data collection for authors
 * ```typescript
 * const authors = defineCollection({
 *   type: 'data',
 *   schema: z.object({
 *     name: z.string(),
 *     email: z.string().email(),
 *     bio: z.string().optional(),
 *     avatar: z.string().url().optional(),
 *     social: z.object({
 *       twitter: z.string().optional(),
 *       github: z.string().optional(),
 *     }).optional(),
 *   }),
 * });
 * ```
 *
 * @example With reference to another collection
 * ```typescript
 * import { defineCollection, z, reference } from '@jay-js/static';
 *
 * const posts = defineCollection({
 *   schema: z.object({
 *     title: z.string(),
 *     author: reference('authors'), // Reference to authors collection
 *     relatedPosts: z.array(reference('blog')).optional(),
 *   }),
 * });
 * ```
 */
export function defineCollection<TSchema extends z.ZodType>(
	config: DefineCollectionConfig<TSchema>
): CollectionConfig<TSchema> {
	// Validate config at define time
	if (!config.schema) {
		throw new Error(
			"[defineCollection] A Zod schema is required. " +
			"Please provide a 'schema' property with a Zod object schema."
		);
	}

	// Validate that schema is a Zod type
	if (!isZodType(config.schema)) {
		throw new Error(
			"[defineCollection] The 'schema' property must be a valid Zod schema. " +
			"Example: z.object({ title: z.string() })"
		);
	}

	// Validate type if provided
	const validTypes: CollectionType[] = ["content", "data"];
	const type = config.type ?? "content";
	
	if (!validTypes.includes(type)) {
		throw new Error(
			`[defineCollection] Invalid collection type: '${type}'. ` +
			`Valid types are: ${validTypes.map(t => `'${t}'`).join(", ")}`
		);
	}

	// Create and freeze the config to prevent mutations
	const collectionConfig: CollectionConfig<TSchema> = Object.freeze({
		type,
		schema: config.schema,
		loader: config.loader,
	});

	return collectionConfig;
}

/**
 * Check if a value is a Zod type
 */
function isZodType(value: unknown): value is z.ZodType {
	return (
		value !== null &&
		typeof value === "object" &&
		"_def" in value &&
		typeof (value as z.ZodType).parse === "function" &&
		typeof (value as z.ZodType).safeParse === "function"
	);
}

/**
 * Validate entry data against a collection's schema
 *
 * @param schema - Zod schema to validate against
 * @param data - Raw data to validate
 * @param options - Validation options
 *
 * @returns Validated and typed data
 * @throws CollectionValidationError if validation fails
 */
export function validateEntryData<TSchema extends z.ZodType>(
	schema: TSchema,
	data: unknown,
	options: ValidationOptions = {}
): z.infer<TSchema> {
	const { entryId = "unknown", filePath, strict = true } = options;

	const result = schema.safeParse(data);

	if (!result.success) {
		const error = new CollectionValidationError(
			formatValidationError(result.error, entryId, filePath),
			result.error,
			entryId,
			filePath
		);

		if (strict) {
			throw error;
		}

		// In non-strict mode, log warning and return partial data
		console.warn(`[Content Collections] ${error.message}`);
		return data as z.infer<TSchema>;
	}

	return result.data;
}

/**
 * Options for validation
 */
export interface ValidationOptions {
	/** Entry ID for error messages */
	entryId?: string;
	/** File path for error messages */
	filePath?: string;
	/** Whether to throw on validation errors (default: true) */
	strict?: boolean;
}

/**
 * Error thrown when collection entry validation fails
 */
export class CollectionValidationError extends Error {
	readonly zodError: z.ZodError;
	readonly entryId: string;
	readonly filePath?: string;

	constructor(
		message: string,
		zodError: z.ZodError,
		entryId: string,
		filePath?: string
	) {
		super(message);
		this.name = "CollectionValidationError";
		this.zodError = zodError;
		this.entryId = entryId;
		this.filePath = filePath;

		// Maintain proper stack trace in V8 environments
		if (Error.captureStackTrace) {
			Error.captureStackTrace(this, CollectionValidationError);
		}
	}

	/**
	 * Get formatted error issues
	 */
	getIssues(): FormattedIssue[] {
		return this.zodError.issues.map(issue => ({
			path: issue.path.join("."),
			message: issue.message,
			code: issue.code,
			expected: "expected" in issue ? String(issue.expected) : undefined,
			received: "received" in issue ? String(issue.received) : undefined,
		}));
	}
}

/**
 * Formatted validation issue
 */
export interface FormattedIssue {
	path: string;
	message: string;
	code: string;
	expected?: string;
	received?: string;
}

/**
 * Format a Zod error into a human-readable message
 */
function formatValidationError(
	error: z.ZodError,
	entryId: string,
	filePath?: string
): string {
	const location = filePath ? `File: ${filePath}` : `Entry: ${entryId}`;
	const issueCount = error.issues.length;
	const issueWord = issueCount === 1 ? "issue" : "issues";

	const issueMessages = error.issues.map(issue => {
		const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
		return `  - ${path}: ${issue.message}`;
	}).join("\n");

	return (
		`Validation failed for ${location}\n` +
		`Found ${issueCount} ${issueWord}:\n` +
		issueMessages
	);
}

/**
 * Parse raw frontmatter data with type coercion
 *
 * This function applies common transformations before Zod validation:
 * - Converts date strings to Date objects
 * - Handles boolean-like strings
 * - Trims string values
 *
 * @param data - Raw frontmatter data
 * @returns Preprocessed data ready for Zod validation
 */
export function preprocessFrontmatter(data: Record<string, unknown>): Record<string, unknown> {
	const result: Record<string, unknown> = {};

	for (const [key, value] of Object.entries(data)) {
		result[key] = preprocessValue(value);
	}

	return result;
}

/**
 * Preprocess a single value
 */
function preprocessValue(value: unknown): unknown {
	if (value === null || value === undefined) {
		return value;
	}

	// Handle arrays
	if (Array.isArray(value)) {
		return value.map(preprocessValue);
	}

	// Handle objects (but not Date)
	if (typeof value === "object" && !(value instanceof Date)) {
		return preprocessFrontmatter(value as Record<string, unknown>);
	}

	// Handle strings
	if (typeof value === "string") {
		const trimmed = value.trim();

		// Try to parse as date (ISO format)
		if (isISODateString(trimmed)) {
			return new Date(trimmed);
		}

		// Handle boolean-like strings
		if (trimmed.toLowerCase() === "true") return true;
		if (trimmed.toLowerCase() === "false") return false;

		return trimmed;
	}

	return value;
}

/**
 * Check if a string looks like an ISO date
 */
function isISODateString(value: string): boolean {
	// Match YYYY-MM-DD or full ISO format
	const isoDateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?(Z|[+-]\d{2}:\d{2})?)?$/;
	return isoDateRegex.test(value);
}
