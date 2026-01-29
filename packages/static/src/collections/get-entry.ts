/**
 * @jay-js/static - getEntry
 *
 * Query function to retrieve a single entry from a content collection.
 *
 * @example
 * ```ts
 * // Get by slug
 * const post = await getEntry('blog', 'hello-world');
 *
 * // Get by collection and slug tuple
 * const [collection, slug] = ['blog', 'hello-world'] as const;
 * const post = await getEntry(collection, slug);
 * ```
 */

import type { CollectionEntry, Collections } from "./types.js";
import { collectionsStore } from "../vite-plugin/services/collections-store.js";

/**
 * Reference to a collection entry (used for relations)
 */
export interface EntryReference<K extends keyof Collections = keyof Collections> {
	/** Collection name */
	collection: K;
	/** Entry slug or id */
	slug: string;
}

/**
 * Get a single entry from a collection by slug or id.
 *
 * @param name - The collection name
 * @param slug - The entry slug or id
 * @returns Promise resolving to the entry or undefined if not found
 *
 * @example
 * ```ts
 * const post = await getEntry('blog', 'hello-world');
 * if (post) {
 *   console.log(post.data.title);
 * }
 * ```
 */
export async function getEntry<K extends keyof Collections>(
	name: K,
	slug: string,
): Promise<CollectionEntry<Collections[K]> | undefined>;

/**
 * Get a single entry using an EntryReference.
 *
 * @param reference - Object with collection and slug
 * @returns Promise resolving to the entry or undefined if not found
 *
 * @example
 * ```ts
 * const ref: EntryReference = { collection: 'blog', slug: 'hello-world' };
 * const post = await getEntry(ref);
 * ```
 */
export async function getEntry<K extends keyof Collections>(
	reference: EntryReference<K>,
): Promise<CollectionEntry<Collections[K]> | undefined>;

/**
 * Implementation of getEntry
 */
export async function getEntry<K extends keyof Collections>(
	nameOrRef: K | EntryReference<K>,
	slug?: string,
): Promise<CollectionEntry<Collections[K]> | undefined> {
	let collectionName: string;
	let entrySlug: string;

	// Handle reference object
	if (typeof nameOrRef === "object" && nameOrRef !== null) {
		collectionName = String(nameOrRef.collection);
		entrySlug = nameOrRef.slug;
	} else {
		collectionName = String(nameOrRef);
		entrySlug = slug ?? "";
	}

	if (!entrySlug) {
		return undefined;
	}

	// Get entries from store
	const entries = collectionsStore.getEntries<Collections[K]>(collectionName);

	// Find by slug or id
	return entries.find(
		(entry) => entry.slug === entrySlug || entry.id === entrySlug,
	);
}

/**
 * Check if an entry exists in a collection.
 *
 * @param name - The collection name
 * @param slug - The entry slug or id
 * @returns Promise resolving to true if entry exists
 *
 * @example
 * ```ts
 * if (await hasEntry('blog', 'hello-world')) {
 *   // Entry exists
 * }
 * ```
 */
export async function hasEntry<K extends keyof Collections>(
	name: K,
	slug: string,
): Promise<boolean> {
	const entry = await getEntry(name, slug);
	return entry !== undefined;
}

/**
 * Get multiple entries by their slugs.
 *
 * @param name - The collection name
 * @param slugs - Array of slugs to retrieve
 * @returns Promise resolving to array of found entries (may be fewer than requested)
 *
 * @example
 * ```ts
 * const posts = await getEntries('blog', ['post-1', 'post-2', 'post-3']);
 * ```
 */
export async function getEntries<K extends keyof Collections>(
	name: K,
	slugs: string[],
): Promise<CollectionEntry<Collections[K]>[]> {
	const results: CollectionEntry<Collections[K]>[] = [];

	for (const slug of slugs) {
		const entry = await getEntry(name, slug);
		if (entry) {
			results.push(entry);
		}
	}

	return results;
}

/**
 * Get all slugs from a collection.
 *
 * @param name - The collection name
 * @returns Promise resolving to array of all slugs
 *
 * @example
 * ```ts
 * const slugs = await getAllSlugs('blog');
 * // Use for static path generation
 * ```
 */
export async function getAllSlugs<K extends keyof Collections>(
	name: K,
): Promise<string[]> {
	const collectionName = String(name);
	const entries = collectionsStore.getEntries<Collections[K]>(collectionName);
	return entries.map((entry) => entry.slug);
}

/**
 * Resolve an array of EntryReferences to actual entries.
 *
 * @param references - Array of entry references
 * @returns Promise resolving to array of resolved entries
 *
 * @example
 * ```ts
 * // In frontmatter: relatedPosts: [{ collection: 'blog', slug: 'post-1' }]
 * const related = await resolveReferences(entry.data.relatedPosts);
 * ```
 */
export async function resolveReferences<K extends keyof Collections>(
	references: EntryReference<K>[],
): Promise<CollectionEntry<Collections[K]>[]> {
	const results: CollectionEntry<Collections[K]>[] = [];

	for (const ref of references) {
		const entry = await getEntry(ref);
		if (entry) {
			results.push(entry);
		}
	}

	return results;
}
