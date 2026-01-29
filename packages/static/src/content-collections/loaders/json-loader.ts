/**
 * @jay-js/static - JSON/Data Content Loader
 *
 * Loader for JSON and YAML data files.
 * Used for data collections that don't have rendered content.
 */

import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import type { RawCollectionEntry } from "../types/internal.js";
import {
	BaseLoader,
	type ContentLoader,
	type LoaderConfig,
	type LoadResult,
} from "./base-loader.js";

/**
 * Extended config for JSON loader
 */
export interface JsonLoaderConfig extends LoaderConfig {
	/** Parse YAML files as well as JSON */
	parseYaml?: boolean;

	/** Custom parser function */
	parser?: (content: string, filePath: string) => Record<string, unknown>;
}

/**
 * JSON/Data Content Loader
 *
 * Loads and parses JSON (and optionally YAML) data files.
 * Used for data collections like authors, settings, translations.
 */
export class JsonLoader extends BaseLoader implements ContentLoader {
	name = "json";

	private parseYaml: boolean;
	private customParser?: (
		content: string,
		filePath: string
	) => Record<string, unknown>;

	constructor(options?: Partial<JsonLoaderConfig>) {
		super();
		this.parseYaml = options?.parseYaml ?? false;
		this.customParser = options?.parser;
	}

	/**
	 * Load all JSON/YAML files from a directory
	 */
	async load(config: LoaderConfig): Promise<RawCollectionEntry[]> {
		const entries: RawCollectionEntry[] = [];
		const extensions =
			config.extensions.length > 0
				? config.extensions
				: this.getDefaultExtensions();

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
	 * Load a single data file by ID
	 */
	async loadEntry(id: string, config: LoaderConfig): Promise<LoadResult> {
		const extensions =
			config.extensions.length > 0
				? config.extensions
				: this.getDefaultExtensions();

		// Try each extension
		for (const ext of extensions) {
			const filePath = join(config.baseDir, `${id}${ext}`);
			try {
				const content = await readFile(filePath, "utf-8");
				const entry = await this.parseFile(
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
	 * Get default file extensions based on configuration
	 */
	private getDefaultExtensions(): string[] {
		const extensions = [".json"];
		if (this.parseYaml) {
			extensions.push(".yaml", ".yml");
		}
		return extensions;
	}

	/**
	 * Recursively walk directory to find data files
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
						const entry = await this.parseFile(
							content,
							itemPath,
							baseDir,
							collection
						);
						entries.push(entry);
					} catch (error) {
						console.warn(`Failed to parse ${itemPath}:`, error);
					}
				}
			}
		}
	}

	/**
	 * Parse a single data file
	 */
	private async parseFile(
		content: string,
		filePath: string,
		baseDir: string,
		collection: string
	): Promise<RawCollectionEntry> {
		const rawData = await this.parseContent(content, filePath);
		const id = this.generateId(filePath, baseDir);
		const slug = this.generateSlug(id);

		return {
			id,
			slug,
			collection,
			filePath,
			rawData,
			// Data collections don't have a body
			body: undefined,
			_internal: {
				rawContent: content,
			},
		};
	}

	/**
	 * Parse file content based on extension
	 */
	private async parseContent(
		content: string,
		filePath: string
	): Promise<Record<string, unknown>> {
		// Use custom parser if provided
		if (this.customParser) {
			return this.customParser(content, filePath);
		}

		const ext = extname(filePath).toLowerCase();

		// Parse JSON
		if (ext === ".json") {
			return this.parseJson(content, filePath);
		}

		// Parse YAML
		if (ext === ".yaml" || ext === ".yml") {
			return this.parseYamlContent(content, filePath);
		}

		throw new Error(`Unsupported file extension: ${ext}`);
	}

	/**
	 * Parse JSON content
	 */
	private parseJson(
		content: string,
		filePath: string
	): Record<string, unknown> {
		try {
			const parsed = JSON.parse(content);
			if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
				throw new Error("JSON file must contain an object at the root level");
			}
			return parsed as Record<string, unknown>;
		} catch (error) {
			throw new Error(
				`Failed to parse JSON file ${filePath}: ${
					error instanceof Error ? error.message : String(error)
				}`
			);
		}
	}

	/**
	 * Parse YAML content
	 * Uses a simple YAML parser for basic cases
	 */
	private parseYamlContent(
		content: string,
		filePath: string
	): Record<string, unknown> {
		try {
			// Simple YAML parsing for basic key-value pairs
			// For full YAML support, users should provide a custom parser
			const result: Record<string, unknown> = {};
			const lines = content.split("\n");

			for (const line of lines) {
				const trimmed = line.trim();
				// Skip empty lines and comments
				if (!trimmed || trimmed.startsWith("#")) {
					continue;
				}

				const colonIndex = trimmed.indexOf(":");
				if (colonIndex > 0) {
					const key = trimmed.slice(0, colonIndex).trim();
					let value: unknown = trimmed.slice(colonIndex + 1).trim();

					// Parse value types
					value = this.parseYamlValue(value as string);

					result[key] = value;
				}
			}

			return result;
		} catch (error) {
			throw new Error(
				`Failed to parse YAML file ${filePath}: ${
					error instanceof Error ? error.message : String(error)
				}`
			);
		}
	}

	/**
	 * Parse a YAML value string to appropriate type
	 */
	private parseYamlValue(value: string): unknown {
		// Remove quotes
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			return value.slice(1, -1);
		}

		// Null
		if (value === "null" || value === "~" || value === "") {
			return null;
		}

		// Boolean
		if (value === "true") return true;
		if (value === "false") return false;

		// Number
		const num = Number(value);
		if (!Number.isNaN(num) && value !== "") {
			return num;
		}

		// Array (simple inline format)
		if (value.startsWith("[") && value.endsWith("]")) {
			const inner = value.slice(1, -1);
			return inner.split(",").map((v) => this.parseYamlValue(v.trim()));
		}

		// Default to string
		return value;
	}

	/**
	 * Generate entry ID from file path
	 */
	protected override generateId(filePath: string, baseDir: string): string {
		const relativePath = relative(baseDir, filePath);
		return relativePath
			.replace(/\.[^.]+$/, "")
			.replace(/\\/g, "/")
			.replace(/^\//, "");
	}
}

/**
 * Create a new JSON loader instance
 */
export function createJsonLoader(
	options?: Partial<JsonLoaderConfig>
): JsonLoader {
	return new JsonLoader(options);
}

/**
 * Create a JSON loader with YAML support
 */
export function createDataLoader(
	options?: Partial<JsonLoaderConfig>
): JsonLoader {
	return new JsonLoader({
		...options,
		parseYaml: true,
	});
}

/**
 * Default JSON loader instance
 */
export const jsonLoader = new JsonLoader();

/**
 * Default data loader with YAML support
 */
export const dataLoader = new JsonLoader({ parseYaml: true });
