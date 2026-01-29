/**
 * @jay-js/static - getCollection
 *
 * Query function to retrieve entries from content collections.
 * Supports filtering, sorting, and grouping operations.
 *
 * @example
 * ```ts
 * // Get all entries
 * const posts = await getCollection('blog');
 *
 * // With filter
 * const published = await getCollection('blog', (entry) => !entry.data.draft);
 *
 * // With advanced options
 * const sorted = await getCollection('blog', {
 *   filter: (entry) => entry.data.category === 'tech',
 *   sortBy: ['-date', 'title'],
 * });
 * ```
 */

import type { CollectionEntry, Collections } from "./types.js";
import { collectionsStore } from "../vite-plugin/services/collections-store.js";

/**
 * Sort direction indicator
 * - Prefix with '-' for descending order
 * - No prefix for ascending order
 */
type SortDirection<T> = T | `-${T & string}`;

/**
 * Options for advanced collection queries
 */
export interface GetCollectionOptions<T> {
	/**
	 * Filter function to select specific entries
	 */
	filter?: (entry: CollectionEntry<T>) => boolean;

	/**
	 * Sort entries by one or more fields
	 * Prefix with '-' for descending order
	 * @example ['date', '-title'] - Sort by date asc, then title desc
	 */
	sortBy?: SortDirection<keyof T>[];

	/**
	 * Limit the number of entries returned
	 */
	limit?: number;

	/**
	 * Skip the first N entries (for pagination)
	 */
	offset?: number;
}

/**
 * Result of groupBy operation
 */
export type GroupedCollection<T, K extends keyof T> = Map<
	T[K],
	CollectionEntry<T>[]
>;

/**
 * Options for grouped collection queries
 */
export interface GetCollectionGroupedOptions<T, K extends keyof T>
	extends GetCollectionOptions<T> {
	/**
	 * Group entries by a field in the data
	 */
	groupBy: K;
}

/**
 * Compare two values for sorting
 */
function compareValues(a: unknown, b: unknown): number {
	// Handle null/undefined
	if (a == null && b == null) return 0;
	if (a == null) return 1;
	if (b == null) return -1;

	// Handle dates
	if (a instanceof Date && b instanceof Date) {
		return a.getTime() - b.getTime();
	}

	// Handle numbers
	if (typeof a === "number" && typeof b === "number") {
		return a - b;
	}

	// Handle strings
	if (typeof a === "string" && typeof b === "string") {
		return a.localeCompare(b);
	}

	// Handle booleans
	if (typeof a === "boolean" && typeof b === "boolean") {
		return a === b ? 0 : a ? -1 : 1;
	}

	// Fallback to string comparison
	return String(a).localeCompare(String(b));
}

/**
 * Sort entries by multiple fields
 */
function sortEntries<T>(
	entries: CollectionEntry<T>[],
	sortBy: SortDirection<keyof T>[],
): CollectionEntry<T>[] {
	return [...entries].sort((a, b) => {
		for (const field of sortBy) {
			const fieldStr = String(field);
			const isDescending = fieldStr.startsWith("-");
			const fieldName = (isDescending ? fieldStr.slice(1) : fieldStr) as keyof T;

			const aValue = a.data[fieldName];
			const bValue = b.data[fieldName];

			const comparison = compareValues(aValue, bValue);

			if (comparison !== 0) {
				return isDescending ? -comparison : comparison;
			}
		}
		return 0;
	});
}

/**
 * Get all entries from a collection.
 *
 * @param name - The collection name
 * @returns Promise resolving to array of collection entries
 *
 * @example
 * ```ts
 * const allPosts = await getCollection('blog');
 * ```
 */
export async function getCollection<K extends keyof Collections>(
	name: K,
): Promise<CollectionEntry<Collections[K]>[]>;

/**
 * Get filtered entries from a collection.
 *
 * @param name - The collection name
 * @param filter - Filter function to select entries
 * @returns Promise resolving to filtered array of entries
 *
 * @example
 * ```ts
 * const published = await getCollection('blog', (entry) => !entry.data.draft);
 * ```
 */
export async function getCollection<K extends keyof Collections>(
	name: K,
	filter: (entry: CollectionEntry<Collections[K]>) => boolean,
): Promise<CollectionEntry<Collections[K]>[]>;

/**
 * Get entries from a collection with advanced options.
 *
 * @param name - The collection name
 * @param options - Query options (filter, sortBy, limit, offset)
 * @returns Promise resolving to processed array of entries
 *
 * @example
 * ```ts
 * const recentPosts = await getCollection('blog', {
 *   filter: (entry) => !entry.data.draft,
 *   sortBy: ['-date'],
 *   limit: 10,
 * });
 * ```
 */
export async function getCollection<K extends keyof Collections>(
	name: K,
	options: GetCollectionOptions<Collections[K]>,
): Promise<CollectionEntry<Collections[K]>[]>;

/**
 * Get entries from a collection grouped by a field.
 *
 * @param name - The collection name
 * @param options - Query options with groupBy
 * @returns Promise resolving to Map of grouped entries
 *
 * @example
 * ```ts
 * const byCategory = await getCollection('blog', {
 *   groupBy: 'category',
 * });
 * // Returns Map<string, CollectionEntry[]>
 * ```
 */
export async function getCollection<
	K extends keyof Collections,
	G extends keyof Collections[K],
>(
	name: K,
	options: GetCollectionGroupedOptions<Collections[K], G>,
): Promise<GroupedCollection<Collections[K], G>>;

/**
 * Implementation of getCollection
 */
export async function getCollection<K extends keyof Collections>(
	name: K,
	filterOrOptions?:
		| ((entry: CollectionEntry<Collections[K]>) => boolean)
		| GetCollectionOptions<Collections[K]>
		| GetCollectionGroupedOptions<Collections[K], keyof Collections[K]>,
): Promise<
	| CollectionEntry<Collections[K]>[]
	| GroupedCollection<Collections[K], keyof Collections[K]>
> {
	// Get entries from store
	const collectionName = String(name);
	let entries = collectionsStore.getEntries<Collections[K]>(collectionName);

	// Handle simple filter function
	if (typeof filterOrOptions === "function") {
		return entries.filter(filterOrOptions);
	}

	// Handle options object
	if (filterOrOptions) {
		const options = filterOrOptions;

		// Apply filter
		if (options.filter) {
			entries = entries.filter(options.filter);
		}

		// Apply sorting
		if (options.sortBy && options.sortBy.length > 0) {
			entries = sortEntries(entries, options.sortBy);
		}

		// Apply offset
		if (options.offset && options.offset > 0) {
			entries = entries.slice(options.offset);
		}

		// Apply limit
		if (options.limit && options.limit > 0) {
			entries = entries.slice(0, options.limit);
		}

		// Handle groupBy
		if ("groupBy" in options && options.groupBy) {
			const groupedOptions = options as GetCollectionGroupedOptions<
				Collections[K],
				keyof Collections[K]
			>;
			const groupField = groupedOptions.groupBy;

			const grouped = new Map<
				Collections[K][typeof groupField],
				CollectionEntry<Collections[K]>[]
			>();

			for (const entry of entries) {
				const groupValue = entry.data[groupField];
				const existing = grouped.get(groupValue) || [];
				existing.push(entry);
				grouped.set(groupValue, existing);
			}

			return grouped;
		}
	}

	return entries;
}

/**
 * Get the count of entries in a collection.
 *
 * @param name - The collection name
 * @param filter - Optional filter function
 * @returns Promise resolving to the count
 *
 * @example
 * ```ts
 * const totalPosts = await getCollectionCount('blog');
 * const publishedCount = await getCollectionCount('blog', (e) => !e.data.draft);
 * ```
 */
export async function getCollectionCount<K extends keyof Collections>(
	name: K,
	filter?: (entry: CollectionEntry<Collections[K]>) => boolean,
): Promise<number> {
	const entries = await getCollection(name, filter ?? (() => true));
	return entries.length;
}

/**
 * Get all unique values for a field in a collection.
 *
 * @param name - The collection name
 * @param field - The field to extract unique values from
 * @returns Promise resolving to array of unique values
 *
 * @example
 * ```ts
 * const categories = await getCollectionValues('blog', 'category');
 * const tags = await getCollectionValues('blog', 'tags');
 * ```
 */
export async function getCollectionValues<
	K extends keyof Collections,
	F extends keyof Collections[K],
>(name: K, field: F): Promise<Collections[K][F][]> {
	const entries = await getCollection(name);
	const values = new Set<Collections[K][F]>();

	for (const entry of entries) {
		const value = entry.data[field];

		// Handle arrays (e.g., tags)
		if (Array.isArray(value)) {
			for (const item of value as unknown[]) {
				values.add(item as Collections[K][F]);
			}
		} else if (value !== undefined && value !== null) {
			values.add(value);
		}
	}

	return Array.from(values);
}
