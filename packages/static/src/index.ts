// Vite Plugin exports (for backward compatibility)
export * from "./vite-plugin/index.js";

// Collections API (defineCollection with directory field)
export * from "./collections/index.js";

// Legacy Content Collections API (deprecated - use collections instead)
// Note: Selective re-export to avoid naming conflicts with ./collections
export {
	// Schema
	validateEntryData,
	preprocessFrontmatter,
	CollectionValidationError,
	// Validators
	reference,
	fields,
	createBlogSchema,
	createDocsSchema,
	createAuthorSchema,
	withComputed,
	partial,
	pick,
	omit,
	// Loaders
	BaseLoader,
	MarkdownLoader,
	createMarkdownLoader,
	markdownLoader,
	JsonLoader,
	createJsonLoader,
	createDataLoader,
	jsonLoader,
	dataLoader,
} from "./content-collections/index.js";

// Re-export types from content-collections that don't conflict
export type {
	FormattedIssue,
	Reference,
	CollectionType,
	DefineCollectionConfig,
	ContentCollectionEntry,
	DataCollectionEntry,
	CollectionFilterFn,
	InferSchemaData,
	CollectionSchema,
	ContentLoader,
	LoaderConfig,
	LoadResult,
	WatchEvent,
	MarkdownLoaderConfig,
	MarkdownHeading,
	ParsedMarkdown,
	JsonLoaderConfig,
} from "./content-collections/index.js";

