/**
 * Collections Store
 *
 * In-memory store for processed content collections.
 * This store holds the parsed entries and is used by virtual modules
 * to serve collection data without generating physical files.
 */

import type { CollectionEntry, ProcessedCollectionConfig } from "../../collections/types.js";

/**
 * Stored collection data
 */
export interface StoredCollection<T = unknown> {
	/** Collection configuration */
	config: ProcessedCollectionConfig<T>;
	/** Parsed and validated entries */
	entries: CollectionEntry<T>[];
	/** Last update timestamp */
	updatedAt: number;
}

/**
 * Collections Store
 *
 * Singleton store for all processed collections.
 * Used by virtual modules to serve data at runtime.
 */
class CollectionsStore {
	/** Internal store map */
	private store = new Map<string, StoredCollection>();

	/** Config path for watching */
	private configPath: string | null = null;

	/**
	 * Set the configuration file path
	 */
	setConfigPath(path: string): void {
		this.configPath = path;
	}

	/**
	 * Get the configuration file path
	 */
	getConfigPath(): string | null {
		return this.configPath;
	}

	/**
	 * Register a collection with its config
	 */
	register<T>(name: string, config: ProcessedCollectionConfig<T>): void {
		this.store.set(name, {
			config: config as ProcessedCollectionConfig<unknown>,
			entries: [],
			updatedAt: Date.now(),
		});
	}

	/**
	 * Update entries for a collection
	 */
	setEntries<T>(name: string, entries: CollectionEntry<T>[]): void {
		const existing = this.store.get(name);
		if (existing) {
			existing.entries = entries as CollectionEntry<unknown>[];
			existing.updatedAt = Date.now();
		} else {
			throw new Error(
				`[CollectionsStore] Collection '${name}' not registered. Call register() first.`
			);
		}
	}

	/**
	 * Get a collection by name
	 */
	get<T>(name: string): StoredCollection<T> | undefined {
		return this.store.get(name) as StoredCollection<T> | undefined;
	}

	/**
	 * Get all entries for a collection
	 */
	getEntries<T>(name: string): CollectionEntry<T>[] {
		const collection = this.store.get(name);
		return (collection?.entries as CollectionEntry<T>[]) ?? [];
	}

	/**
	 * Get collection config
	 */
	getConfig<T>(name: string): ProcessedCollectionConfig<T> | undefined {
		const collection = this.store.get(name);
		return collection?.config as ProcessedCollectionConfig<T> | undefined;
	}

	/**
	 * Check if a collection exists
	 */
	has(name: string): boolean {
		return this.store.has(name);
	}

	/**
	 * Get all collection names
	 */
	getNames(): string[] {
		return Array.from(this.store.keys());
	}

	/**
	 * Get all collections
	 */
	getAll(): Map<string, StoredCollection> {
		return new Map(this.store);
	}

	/**
	 * Clear all collections
	 */
	clear(): void {
		this.store.clear();
		this.configPath = null;
	}

	/**
	 * Remove a specific collection
	 */
	remove(name: string): boolean {
		return this.store.delete(name);
	}

	/**
	 * Get stats about the store
	 */
	getStats(): {
		collectionCount: number;
		totalEntries: number;
		collections: Array<{ name: string; entryCount: number; type: string }>;
	} {
		const collections: Array<{ name: string; entryCount: number; type: string }> = [];
		let totalEntries = 0;

		for (const [name, data] of this.store) {
			collections.push({
				name,
				entryCount: data.entries.length,
				type: data.config.type,
			});
			totalEntries += data.entries.length;
		}

		return {
			collectionCount: this.store.size,
			totalEntries,
			collections,
		};
	}
}

/**
 * Singleton instance of the collections store
 */
export const collectionsStore = new CollectionsStore();

/**
 * Export the class for testing purposes
 */
export { CollectionsStore };
