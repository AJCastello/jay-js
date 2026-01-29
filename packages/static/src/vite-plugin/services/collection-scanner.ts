/**
 * Collection Scanner
 *
 * Recursive file scanner for content collections.
 * Processes directories, generates slugs, parses frontmatter,
 * and creates CollectionEntry objects.
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, basename, extname, dirname } from "node:path";
import matter from "gray-matter";
import type { z } from "zod";
import type { CollectionEntry, ProcessedCollectionConfig, RenderedContent, Heading } from "../../collections/types.js";

/**
 * File information with metadata
 */
export interface FileInfo {
	/** Absolute path to the file */
	absolutePath: string;
	/** Path relative to collection directory */
	relativePath: string;
	/** URL-friendly slug */
	slug: string;
	/** Unique deterministic ID */
	id: string;
	/** File extension without dot */
	extension: string;
}

/**
 * Slug format options
 */
export type SlugFormat = "flat" | "nested" | "filename-only";

/**
 * Scanner options
 */
export interface ScannerOptions {
	/** Glob pattern for including files */
	include?: string;
	/** Slug format: 'flat' (dir-file), 'nested' (dir/file), 'filename-only' */
	slugFormat?: SlugFormat;
	/** Whether to process hidden directories (starting with .) */
	includeHidden?: boolean;
	/** File extensions to process */
	extensions?: string[];
}

/**
 * Result of scanning a collection
 */
export interface ScanResult<T = unknown> {
	/** Successfully processed entries */
	entries: CollectionEntry<T>[];
	/** Files that failed to process */
	errors: ScanError[];
	/** Total files found */
	totalFiles: number;
	/** Successfully processed count */
	processedCount: number;
}

/**
 * Error during scanning/processing
 */
export interface ScanError {
	/** File path */
	filePath: string;
	/** Error message */
	message: string;
	/** Error type */
	type: "parse" | "validation" | "read" | "unknown";
	/** Original error */
	cause?: Error;
	/** Zod validation error details (for validation errors) */
	zodError?: z.ZodError;
}

/**
 * Default file extensions for content collections
 */
const DEFAULT_CONTENT_EXTENSIONS = [".md", ".mdx"];
const DEFAULT_DATA_EXTENSIONS = [".json", ".yaml", ".yml"];

/**
 * Generate a URL-friendly slug from a relative path.
 *
 * @param relativePath - Path relative to collection root
 * @param format - Slug format option
 * @returns URL-friendly slug
 *
 * @example
 * generateSlug('router/overview.md', 'flat')    // 'router-overview'
 * generateSlug('router/overview.md', 'nested')  // 'router/overview'
 * generateSlug('router/overview.md', 'filename-only') // 'overview'
 */
export function generateSlug(
	relativePath: string,
	format: SlugFormat = "flat",
): string {
	// Remove extension
	const pathWithoutExt = relativePath.replace(/\.[^/.]+$/, "");

	// Normalize separators
	const normalized = pathWithoutExt.replace(/\\/g, "/");

	switch (format) {
		case "filename-only":
			return slugify(basename(normalized));

		case "nested":
			// Keep path structure but slugify each segment
			return normalized
				.split("/")
				.map(slugify)
				.join("/");

		case "flat":
		default:
			// Replace path separators with hyphens
			return slugify(normalized.replace(/\//g, "-"));
	}
}

/**
 * Convert a string to a URL-friendly slug.
 *
 * @param text - Text to slugify
 * @returns URL-friendly slug
 */
export function slugify(text: string): string {
	return text
		.toLowerCase()
		.trim()
		.replace(/[^\w\s-]/g, "") // Remove special characters
		.replace(/[\s_]+/g, "-") // Replace spaces and underscores with hyphens
		.replace(/-+/g, "-") // Replace multiple hyphens with single
		.replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
}

/**
 * Generate a unique, deterministic ID from a relative path.
 *
 * @param relativePath - Path relative to collection root
 * @returns Unique ID
 */
export function generateId(relativePath: string): string {
	// Normalize path: remove extension, normalize separators
	const normalized = relativePath
		.replace(/\.[^/.]+$/, "")
		.replace(/\\/g, "/")
		.toLowerCase();

	return normalized;
}

/**
 * Check if a file should be included based on extension.
 */
function shouldIncludeFile(
	filePath: string,
	extensions: string[],
): boolean {
	const ext = extname(filePath).toLowerCase();
	return extensions.includes(ext);
}

/**
 * Check if a directory should be processed.
 */
function shouldProcessDirectory(
	dirName: string,
	includeHidden: boolean,
): boolean {
	if (dirName.startsWith(".") && !includeHidden) {
		return false;
	}
	// Skip common non-content directories
	if (["node_modules", "__tests__", "__mocks__"].includes(dirName)) {
		return false;
	}
	return true;
}

/**
 * Recursively get all files from a directory with metadata.
 *
 * @param dirPath - Directory to scan
 * @param basePath - Base path for relative path calculation
 * @param options - Scanner options
 * @returns Array of FileInfo objects
 */
export function getFilesRecursively(
	dirPath: string,
	basePath: string,
	options: ScannerOptions = {},
): FileInfo[] {
	const {
		slugFormat = "flat",
		includeHidden = false,
		extensions = [...DEFAULT_CONTENT_EXTENSIONS, ...DEFAULT_DATA_EXTENSIONS],
	} = options;

	const files: FileInfo[] = [];

	let entries: string[];
	try {
		entries = readdirSync(dirPath);
	} catch (error) {
		console.warn(`[CollectionScanner] Cannot read directory: ${dirPath}`);
		return files;
	}

	for (const entry of entries) {
		const fullPath = join(dirPath, entry);

		let stat;
		try {
			stat = statSync(fullPath);
		} catch {
			continue;
		}

		if (stat.isDirectory()) {
			if (shouldProcessDirectory(entry, includeHidden)) {
				files.push(...getFilesRecursively(fullPath, basePath, options));
			}
		} else if (stat.isFile()) {
			if (shouldIncludeFile(fullPath, extensions)) {
				const relativePath = relative(basePath, fullPath);
				const ext = extname(fullPath).slice(1); // Remove the dot

				files.push({
					absolutePath: fullPath,
					relativePath,
					slug: generateSlug(relativePath, slugFormat),
					id: generateId(relativePath),
					extension: ext,
				});
			}
		}
	}

	return files;
}

/**
 * Parse frontmatter and content from a file.
 *
 * @param content - Raw file content
 * @param filePath - File path for error reporting
 * @returns Parsed data and body, or error
 */
export function parseFrontmatter(
	content: string,
	filePath: string,
): { data: Record<string, unknown>; body: string } | { error: ScanError } {
	try {
		const result = matter(content);
		return {
			data: result.data as Record<string, unknown>,
			body: result.content.trim(),
		};
	} catch (error) {
		return {
			error: {
				filePath,
				message: `Failed to parse frontmatter: ${error instanceof Error ? error.message : String(error)}`,
				type: "parse",
				cause: error instanceof Error ? error : undefined,
			},
		};
	}
}

/**
 * Validate data against a Zod schema with enhanced error formatting.
 *
 * @param data - Data to validate
 * @param schema - Zod schema
 * @param filePath - File path for error reporting
 * @param options - Validation options
 * @returns Validated data or error
 */
export function validateData<T>(
	data: Record<string, unknown>,
	schema: z.ZodType<T>,
	filePath: string,
	options: ValidationDataOptions = {},
): { data: T } | { error: ScanError; zodError?: z.ZodError } {
	const { showDetailedErrors = true } = options;

	const result = schema.safeParse(data);

	if (result.success) {
		return { data: result.data };
	}

	// Format issues with detailed context
	const issues = result.error.issues
		.map((issue) => {
			const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";

			// Provide more detailed messages based on error type
			switch (issue.code) {
				case "invalid_type":
					return `Field "${path}": expected ${issue.expected}, received ${issue.received}`;
				case "too_small":
					if (issue.type === "string" && issue.minimum === 1) {
						return `Field "${path}": is required (cannot be empty)`;
					}
					return `Field "${path}": ${issue.message}`;
				case "invalid_enum_value":
					const options = (issue.options as string[]).join(", ");
					return `Field "${path}": must be one of [${options}], received "${issue.received}"`;
				default:
					return `Field "${path}": ${issue.message}`;
			}
		})
		.join("\n   ");

	const errorMessage = showDetailedErrors
		? `Validation failed:\n   ${issues}`
		: `Validation failed: ${result.error.issues.length} issue(s)`;

	return {
		error: {
			filePath,
			message: errorMessage,
			type: "validation",
		},
		zodError: result.error,
	};
}

/**
 * Options for data validation
 */
export interface ValidationDataOptions {
	/** Show detailed error messages */
	showDetailedErrors?: boolean;
}

/**
 * Create a render function for markdown content.
 *
 * @param body - Markdown body content
 * @returns Async render function
 */
function createRenderFunction(body: string): () => Promise<RenderedContent> {
	return async () => {
		// Dynamic import to avoid bundling the parser when not needed
		const { parseMarkdown } = await import("../utils/parse-markdown.js");
		const result = parseMarkdown(body);

		return {
			html: result.html,
			headings: (result.headings || []) as Heading[],
		};
	};
}

/**
 * Process a single file into a CollectionEntry.
 *
 * @param fileInfo - File metadata
 * @param collectionName - Name of the collection
 * @param schema - Optional Zod schema for validation
 * @returns CollectionEntry or error
 */
export function processFile<T>(
	fileInfo: FileInfo,
	collectionName: string,
	schema?: z.ZodType<T>,
): CollectionEntry<T> | { error: ScanError } {
	// Read file content
	let content: string;
	try {
		content = readFileSync(fileInfo.absolutePath, "utf-8");
	} catch (error) {
		return {
			error: {
				filePath: fileInfo.absolutePath,
				message: `Failed to read file: ${error instanceof Error ? error.message : String(error)}`,
				type: "read",
				cause: error instanceof Error ? error : undefined,
			},
		};
	}

	// Handle different file types
	const ext = fileInfo.extension.toLowerCase();

	if (ext === "md" || ext === "mdx") {
		return processMarkdownFile(fileInfo, collectionName, content, schema);
	}

	if (ext === "json") {
		return processJsonFile(fileInfo, collectionName, content, schema);
	}

	if (ext === "yaml" || ext === "yml") {
		return processYamlFile(fileInfo, collectionName, content, schema);
	}

	return {
		error: {
			filePath: fileInfo.absolutePath,
			message: `Unsupported file type: .${ext}`,
			type: "unknown",
		},
	};
}

/**
 * Process a Markdown file.
 */
function processMarkdownFile<T>(
	fileInfo: FileInfo,
	collectionName: string,
	content: string,
	schema?: z.ZodType<T>,
): CollectionEntry<T> | { error: ScanError } {
	// Parse frontmatter
	const parsed = parseFrontmatter(content, fileInfo.absolutePath);
	if ("error" in parsed) {
		return parsed;
	}

	// Validate if schema provided
	let data: T;
	if (schema) {
		const validated = validateData(parsed.data, schema, fileInfo.absolutePath);
		if ("error" in validated) {
			// Include zodError for detailed error formatting
			return {
				error: {
					...validated.error,
					zodError: validated.zodError,
				},
			};
		}
		data = validated.data;
	} else {
		data = parsed.data as T;
	}

	return {
		id: fileInfo.id,
		slug: fileInfo.slug,
		filePath: fileInfo.absolutePath,
		data,
		body: parsed.body,
		render: createRenderFunction(parsed.body),
	};
}

/**
 * Process a JSON file.
 */
function processJsonFile<T>(
	fileInfo: FileInfo,
	collectionName: string,
	content: string,
	schema?: z.ZodType<T>,
): CollectionEntry<T> | { error: ScanError } {
	let data: Record<string, unknown>;
	try {
		data = JSON.parse(content);
	} catch (error) {
		return {
			error: {
				filePath: fileInfo.absolutePath,
				message: `Invalid JSON: ${error instanceof Error ? error.message : String(error)}`,
				type: "parse",
				cause: error instanceof Error ? error : undefined,
			},
		};
	}

	// Validate if schema provided
	let validatedData: T;
	if (schema) {
		const validated = validateData(data, schema, fileInfo.absolutePath);
		if ("error" in validated) {
			return {
				error: {
					...validated.error,
					zodError: validated.zodError,
				},
			};
		}
		validatedData = validated.data;
	} else {
		validatedData = data as T;
	}

	return {
		id: fileInfo.id,
		slug: fileInfo.slug,
		filePath: fileInfo.absolutePath,
		data: validatedData,
		body: "", // No body for data files
		render: async () => ({ html: "", headings: [] }),
	};
}

/**
 * Process a YAML file.
 */
function processYamlFile<T>(
	fileInfo: FileInfo,
	collectionName: string,
	content: string,
	schema?: z.ZodType<T>,
): CollectionEntry<T> | { error: ScanError } {
	// gray-matter can parse YAML
	let data: Record<string, unknown>;
	try {
		// Use gray-matter's YAML parser via a fake frontmatter document
		const parsed = matter(`---\n${content}\n---`);
		data = parsed.data as Record<string, unknown>;
	} catch (error) {
		return {
			error: {
				filePath: fileInfo.absolutePath,
				message: `Invalid YAML: ${error instanceof Error ? error.message : String(error)}`,
				type: "parse",
				cause: error instanceof Error ? error : undefined,
			},
		};
	}

	// Validate if schema provided
	let validatedData: T;
	if (schema) {
		const validated = validateData(data, schema, fileInfo.absolutePath);
		if ("error" in validated) {
			return {
				error: {
					...validated.error,
					zodError: validated.zodError,
				},
			};
		}
		validatedData = validated.data;
	} else {
		validatedData = data as T;
	}

	return {
		id: fileInfo.id,
		slug: fileInfo.slug,
		filePath: fileInfo.absolutePath,
		data: validatedData,
		body: "",
		render: async () => ({ html: "", headings: [] }),
	};
}

/**
 * Scan a collection directory and process all entries.
 *
 * @param config - Collection configuration
 * @param collectionName - Name of the collection
 * @param rootPath - Project root path
 * @returns Scan result with entries and errors
 */
export function scanCollection<T>(
	config: ProcessedCollectionConfig<T>,
	collectionName: string,
	rootPath: string,
): ScanResult<T> {
	const collectionPath = join(rootPath, config.directory);

	// Get validation mode from config
	const validationMode = config.validationMode || "lenient";

	// Determine extensions based on collection type
	const extensions =
		config.type === "content"
			? DEFAULT_CONTENT_EXTENSIONS
			: DEFAULT_DATA_EXTENSIONS;

	// Get all files
	const files = getFilesRecursively(collectionPath, collectionPath, {
		extensions,
		slugFormat: "flat",
		includeHidden: false,
	});

	const entries: CollectionEntry<T>[] = [];
	const errors: ScanError[] = [];

	// Process each file
	for (const fileInfo of files) {
		const result = processFile<T>(fileInfo, collectionName, config.schema);

		if ("error" in result) {
			errors.push(result.error);
		} else {
			entries.push(result);
		}
	}

	// Handle errors based on validation mode
	if (errors.length > 0) {
		handleValidationErrors(errors, collectionName, config.schema, validationMode);
	} else if (validationMode !== "silent" && entries.length > 0) {
		// Log success
		console.log(
			`✅ [jay-js/static] Collection "${collectionName}": ${entries.length} entries validated successfully`,
		);
	}

	return {
		entries,
		errors,
		totalFiles: files.length,
		processedCount: entries.length,
	};
}

/**
 * Handle validation errors based on mode
 */
function handleValidationErrors(
	errors: ScanError[],
	collectionName: string,
	schema: z.ZodType,
	mode: "strict" | "lenient" | "silent",
): void {
	if (mode === "silent") {
		return;
	}

	const validationErrors = errors.filter((e) => e.type === "validation");
	const otherErrors = errors.filter((e) => e.type !== "validation");

	// Log summary header
	console.error("");
	console.error("\x1b[31m━".repeat(60) + "\x1b[0m");
	console.error(
		`\x1b[31m\x1b[1m ❌ Content Collection Errors: ${collectionName}\x1b[0m`,
	);
	console.error("\x1b[31m━".repeat(60) + "\x1b[0m");

	// Log each error (max 10)
	const displayErrors = errors.slice(0, 10);
	for (const error of displayErrors) {
		console.error("");
		console.error(`\x1b[33m📄 ${error.filePath}\x1b[0m`);
		console.error(`   ${error.message}`);
	}

	if (errors.length > 10) {
		console.error("");
		console.error(
			`\x1b[33m   ... and ${errors.length - 10} more error(s)\x1b[0m`,
		);
	}

	// Show summary
	console.error("");
	console.error(
		`   \x1b[1mTotal:\x1b[0m ${errors.length} error(s) (${validationErrors.length} validation, ${otherErrors.length} other)`,
	);
	console.error("");

	// In strict mode, throw error
	if (mode === "strict") {
		throw new Error(
			`[jay-js/static] Validation failed for collection "${collectionName}": ${errors.length} error(s). ` +
				`Use 'strict: false' or 'strict: "lenient"' in defineCollection to allow invalid entries.`,
		);
	}
}

/**
 * Collection Scanner class for stateful scanning operations.
 */
export class CollectionScanner {
	private rootPath: string;

	constructor(rootPath: string) {
		this.rootPath = rootPath;
	}

	/**
	 * Scan a collection and return entries.
	 */
	scan<T>(
		config: ProcessedCollectionConfig<T>,
		collectionName: string,
	): ScanResult<T> {
		return scanCollection(config, collectionName, this.rootPath);
	}

	/**
	 * Scan multiple collections.
	 */
	scanAll(
		collections: Record<string, ProcessedCollectionConfig<unknown>>,
	): Map<string, ScanResult<unknown>> {
		const results = new Map<string, ScanResult<unknown>>();

		for (const [name, config] of Object.entries(collections)) {
			results.set(name, this.scan(config, name));
		}

		return results;
	}
}

/**
 * Factory function to create a scanner.
 */
export function createCollectionScanner(rootPath: string): CollectionScanner {
	return new CollectionScanner(rootPath);
}
