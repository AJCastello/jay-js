/**
 * @jay-js/static - Base Content Loader
 *
 * Interface and base class for content loaders.
 * Loaders are responsible for reading and parsing content files.
 */

import type { RawCollectionEntry } from "../types/internal.js";

/**
 * Configuration for a content loader
 */
export interface LoaderConfig {
	/** Base directory for content */
	baseDir: string;

	/** Collection name */
	collection: string;

	/** File extensions to process */
	extensions: string[];
}

/**
 * Result from loading a single file
 */
export interface LoadResult {
	/** Whether the load was successful */
	success: boolean;

	/** Loaded entry data (if successful) */
	entry?: RawCollectionEntry;

	/** Error message (if failed) */
	error?: string;
}

/**
 * Interface for content loaders
 *
 * Implement this interface to create custom loaders for
 * different content sources (filesystem, CMS, API, etc.)
 */
export interface ContentLoader {
	/** Unique name for this loader */
	name: string;

	/**
	 * Load all entries from the content source
	 * @param config - Loader configuration
	 * @returns Array of raw entries
	 */
	load(config: LoaderConfig): Promise<RawCollectionEntry[]>;

	/**
	 * Load a single entry by ID
	 * @param id - Entry ID
	 * @param config - Loader configuration
	 * @returns Load result with entry or error
	 */
	loadEntry?(id: string, config: LoaderConfig): Promise<LoadResult>;

	/**
	 * Watch for changes in the content source
	 * @param config - Loader configuration
	 * @param callback - Function to call when content changes
	 * @returns Cleanup function to stop watching
	 */
	watch?(
		config: LoaderConfig,
		callback: (event: WatchEvent) => void
	): () => void;
}

/**
 * Watch event for content changes
 */
export interface WatchEvent {
	/** Type of change */
	type: "add" | "change" | "unlink";

	/** File path that changed */
	path: string;

	/** Entry ID affected */
	id: string;
}

/**
 * Abstract base class for content loaders
 * Provides common functionality for file-based loaders
 */
export abstract class BaseLoader implements ContentLoader {
	abstract name: string;

	abstract load(config: LoaderConfig): Promise<RawCollectionEntry[]>;

	/**
	 * Generate entry ID from file path
	 */
	protected generateId(filePath: string, baseDir: string): string {
		const relativePath = filePath.replace(baseDir, "").replace(/^\//, "");
		// Remove extension and convert to ID format
		return relativePath
			.replace(/\.[^.]+$/, "")
			.replace(/\//g, "/")
			.toLowerCase();
	}

	/**
	 * Generate URL-friendly slug from ID
	 */
	protected generateSlug(id: string): string {
		return id
			.toLowerCase()
			.replace(/\s+/g, "-")
			.replace(/[^a-z0-9\-\/]/g, "")
			.replace(/\/+/g, "/")
			.replace(/^\/|\/$/g, "");
	}
}
