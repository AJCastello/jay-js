/**
 * Type declarations for virtual:collections/* modules
 *
 * Add this to your project's tsconfig.json:
 * "types": ["@jay-js/static/virtual-collections"]
 *
 * Or reference directly:
 * /// <reference types="@jay-js/static/virtual-collections" />
 */

declare module "virtual:collections/*" {
	/**
	 * A collection entry with validated frontmatter data
	 */
	export interface Entry<T = Record<string, unknown>> {
		/** Unique identifier based on file path */
		id: string;
		/** URL-friendly slug */
		slug: string;
		/** Absolute file path */
		filePath: string;
		/** Validated frontmatter data */
		data: T;
		/** Raw markdown content (without frontmatter) */
		body: string;
		/** Render markdown to HTML */
		render(): Promise<{ html: string; headings: Array<{ depth: number; slug: string; text: string }> }>;
	}

	/**
	 * All entries in the collection
	 */
	export const entries: Entry[];

	/**
	 * Get all entries from the collection
	 * @param filter - Optional filter function
	 * @returns Filtered collection entries
	 */
	export function getCollection<T extends Entry = Entry>(
		filter?: (entry: T) => boolean
	): T[];

	/**
	 * Get a single entry by slug or id
	 * @param slug - The entry slug or id to find
	 * @returns The entry or undefined if not found
	 */
	export function getEntry<T extends Entry = Entry>(slug: string): T | undefined;

	/**
	 * Check if an entry exists in the collection
	 * @param slug - The entry slug or id to check
	 * @returns True if the entry exists
	 */
	export function hasEntry(slug: string): boolean;

	/**
	 * Get all entry slugs from the collection
	 * @returns Array of slugs
	 */
	export function getAllSlugs(): string[];

	/**
	 * Get the total count of entries in the collection
	 * @returns The number of entries
	 */
	export function getCount(): number;

	/**
	 * Default export is the entries array
	 */
	const _default: Entry[];
	export default _default;
}
