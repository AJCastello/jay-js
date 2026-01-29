/**
 * @jay-js/static - Content Loaders
 *
 * Exports for content loaders that read and parse
 * content files from various sources.
 */

// Base loader interface and class
export {
	BaseLoader,
	type ContentLoader,
	type LoaderConfig,
	type LoadResult,
	type WatchEvent,
} from "./base-loader.js";

// Markdown/MDX loader
export {
	MarkdownLoader,
	createMarkdownLoader,
	markdownLoader,
	type MarkdownLoaderConfig,
	type MarkdownHeading,
	type ParsedMarkdown,
} from "./markdown-loader.js";

// JSON/Data loader
export {
	JsonLoader,
	createJsonLoader,
	createDataLoader,
	jsonLoader,
	dataLoader,
	type JsonLoaderConfig,
} from "./json-loader.js";
