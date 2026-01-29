/**
 * @jay-js/static - Schema Module
 *
 * Exports for defining and validating content collection schemas.
 */

// Main defineCollection function
export {
	defineCollection,
	validateEntryData,
	preprocessFrontmatter,
	CollectionValidationError,
} from "./define-collection.js";

export type {
	ValidationOptions,
	FormattedIssue,
} from "./define-collection.js";

// Schema validators and helpers
export {
	reference,
	fields,
	createBlogSchema,
	createDocsSchema,
	createAuthorSchema,
	withComputed,
	partial,
	pick,
	omit,
} from "./validators.js";

export type { Reference } from "./validators.js";
