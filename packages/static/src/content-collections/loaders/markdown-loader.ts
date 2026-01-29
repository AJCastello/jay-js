/**
 * @jay-js/static - Markdown Content Loader
 *
 * Loader for Markdown and MDX content files.
 * Extracts frontmatter and content from .md/.mdx files.
 */

import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import matter from "gray-matter";
import { marked, type MarkedOptions } from "marked";
import type { RawCollectionEntry } from "../types/internal.js";
import {
	BaseLoader,
	type ContentLoader,
	type LoaderConfig,
	type LoadResult,
} from "./base-loader.js";

/**
 * Extended config for Markdown loader
 */
export interface MarkdownLoaderConfig extends LoaderConfig {
	/** Enable GitHub Flavored Markdown */
	gfm?: boolean;

	/** Enable smart quotes, dashes, etc */
	smartypants?: boolean;

	/** Enable heading IDs */
	headerIds?: boolean;

	/** Custom marked options */
	markedOptions?: MarkedOptions;
}

/**
 * Heading extracted from Markdown content
 */
export interface MarkdownHeading {
	depth: 1 | 2 | 3 | 4 | 5 | 6;
	slug: string;
	text: string;
}

/**
 * Result of parsing a Markdown file
 */
export interface ParsedMarkdown {
	/** Raw frontmatter data */
	frontmatter: Record<string, unknown>;

	/** Raw Markdown content (without frontmatter) */
	body: string;

	/** Rendered HTML content */
	html: string;

	/** Extracted headings */
	headings: MarkdownHeading[];
}

/**
 * Markdown Content Loader
 *
 * Loads and parses Markdown/MDX files from a directory.
 * Extracts frontmatter using gray-matter and converts content using marked.
 */
export class MarkdownLoader extends BaseLoader implements ContentLoader {
	name = "markdown";

	private markedOptions: MarkedOptions;

	constructor(options?: Partial<MarkdownLoaderConfig>) {
		super();
		this.markedOptions = {
			gfm: options?.gfm ?? true,
			...options?.markedOptions,
		};
	}

	/**
	 * Load all Markdown files from a directory
	 */
	async load(config: LoaderConfig): Promise<RawCollectionEntry[]> {
		const entries: RawCollectionEntry[] = [];
		const extensions = config.extensions.length > 0
			? config.extensions
			: [".md", ".mdx"];

		await this.walkDirectory(
			config.baseDir,
			config.baseDir,
			config.collection,
			extensions,
			entries
		);

		return entries;
	}

	/**
	 * Load a single Markdown file by ID
	 */
	async loadEntry(id: string, config: LoaderConfig): Promise<LoadResult> {
		const extensions = config.extensions.length > 0
			? config.extensions
			: [".md", ".mdx"];

		// Try each extension
		for (const ext of extensions) {
			const filePath = join(config.baseDir, `${id}${ext}`);
			try {
				const content = await readFile(filePath, "utf-8");
				const entry = this.parseFile(
					content,
					filePath,
					config.baseDir,
					config.collection
				);
				return { success: true, entry };
			} catch {
				// Try next extension
				continue;
			}
		}

		return {
			success: false,
			error: `Entry not found: ${id}`,
		};
	}

	/**
	 * Recursively walk directory to find content files
	 */
	private async walkDirectory(
		currentDir: string,
		baseDir: string,
		collection: string,
		extensions: string[],
		entries: RawCollectionEntry[]
	): Promise<void> {
		const items = await readdir(currentDir);

		for (const item of items) {
			const itemPath = join(currentDir, item);
			const stats = await stat(itemPath);

			if (stats.isDirectory()) {
				// Skip hidden directories
				if (!item.startsWith(".")) {
					await this.walkDirectory(
						itemPath,
						baseDir,
						collection,
						extensions,
						entries
					);
				}
			} else if (stats.isFile()) {
				const ext = extname(item).toLowerCase();
				if (extensions.includes(ext)) {
					try {
						const content = await readFile(itemPath, "utf-8");
						const entry = this.parseFile(content, itemPath, baseDir, collection);
						entries.push(entry);
					} catch (error) {
						console.warn(`Failed to parse ${itemPath}:`, error);
					}
				}
			}
		}
	}

	/**
	 * Parse a single Markdown file
	 */
	private parseFile(
		content: string,
		filePath: string,
		baseDir: string,
		collection: string
	): RawCollectionEntry {
		const { frontmatter, body, headings } = this.parseMarkdown(content);
		const id = this.generateId(filePath, baseDir);
		const slug = this.generateSlug(id);

		return {
			id,
			slug,
			collection,
			filePath,
			rawData: frontmatter,
			body,
			_internal: {
				headings,
				rawContent: content,
			},
		};
	}

	/**
	 * Parse Markdown content
	 */
	parseMarkdown(content: string): ParsedMarkdown {
		// Extract frontmatter
		const { data: frontmatter, content: body } = matter(content);

		// Extract headings by parsing the markdown manually first
		const headings: MarkdownHeading[] = [];
		const headingRegex = /^(#{1,6})\s+(.+)$/gm;
		let match: RegExpExecArray | null;
		while ((match = headingRegex.exec(body)) !== null) {
			const depth = match[1].length as 1 | 2 | 3 | 4 | 5 | 6;
			const text = match[2].trim();
			const slug = this.slugify(text);
			headings.push({ depth, slug, text });
		}

		// Parse Markdown to HTML using synchronous API
		const html = marked.parse(body, {
			...this.markedOptions,
			async: false,
		}) as string;

		return {
			frontmatter,
			body,
			html,
			headings,
		};
	}

	/**
	 * Convert text to URL-friendly slug
	 */
	private slugify(text: string): string {
		return text
			.toLowerCase()
			.replace(/[^\w\s-]/g, "")
			.replace(/\s+/g, "-")
			.replace(/--+/g, "-")
			.trim();
	}

	/**
	 * Generate entry ID from file path
	 * Overrides base implementation to handle nested directories
	 */
	protected override generateId(filePath: string, baseDir: string): string {
		const relativePath = relative(baseDir, filePath);
		// Remove extension and normalize path separators
		return relativePath
			.replace(/\.[^.]+$/, "")
			.replace(/\\/g, "/")
			.replace(/^\//, "");
	}
}

/**
 * Create a new Markdown loader instance
 */
export function createMarkdownLoader(
	options?: Partial<MarkdownLoaderConfig>
): MarkdownLoader {
	return new MarkdownLoader(options);
}

/**
 * Default Markdown loader instance
 */
export const markdownLoader = new MarkdownLoader();
