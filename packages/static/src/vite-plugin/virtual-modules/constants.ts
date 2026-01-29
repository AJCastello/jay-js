/**
 * Virtual Module Constants
 *
 * Defines the prefixes and patterns used for Content Collections virtual modules
 */

/**
 * Base prefix for all content collection virtual modules
 */
export const VIRTUAL_PREFIX = "virtual:content";

/**
 * Virtual module ID for the collections configuration
 * @example import { collections } from 'virtual:content/config'
 */
export const VIRTUAL_CONFIG_ID = `${VIRTUAL_PREFIX}/config`;

/**
 * Virtual module ID for generated types
 * @example import type { BlogEntry } from 'virtual:content/types'
 */
export const VIRTUAL_TYPES_ID = `${VIRTUAL_PREFIX}/types`;

/**
 * Pattern to match collection-specific virtual modules
 * @example 'virtual:content/blog' matches and extracts 'blog'
 */
export const COLLECTION_MODULE_PATTERN = new RegExp(
	`^${VIRTUAL_PREFIX}/([a-zA-Z][a-zA-Z0-9_-]*)$`
);

/**
 * Resolved ID prefix (Vite convention)
 * Virtual modules are resolved with a null byte prefix
 */
export const RESOLVED_PREFIX = "\0virtual:content";

/**
 * Get the resolved ID for a virtual module
 */
export function getResolvedId(id: string): string {
	return `\0${id}`;
}

/**
 * Check if an ID is a content collection virtual module
 */
export function isVirtualContentModule(id: string): boolean {
	return id.startsWith(VIRTUAL_PREFIX);
}

/**
 * Check if an ID is a resolved virtual module
 */
export function isResolvedVirtualModule(id: string): boolean {
	return id.startsWith(RESOLVED_PREFIX);
}

/**
 * Extract the original virtual module ID from a resolved ID
 */
export function getOriginalId(resolvedId: string): string {
	return resolvedId.slice(1); // Remove the null byte prefix
}

/**
 * Extract collection name from a virtual module ID
 * @returns The collection name or null if not a collection module
 */
export function extractCollectionName(id: string): string | null {
	// Handle resolved IDs
	const normalizedId = id.startsWith("\0") ? id.slice(1) : id;

	// Check for config or types modules
	if (
		normalizedId === VIRTUAL_CONFIG_ID ||
		normalizedId === VIRTUAL_TYPES_ID
	) {
		return null;
	}

	// Try to match collection pattern
	const match = normalizedId.match(COLLECTION_MODULE_PATTERN);
	return match ? match[1] : null;
}

/**
 * Build a virtual module ID for a specific collection
 */
export function buildCollectionModuleId(collectionName: string): string {
	return `${VIRTUAL_PREFIX}/${collectionName}`;
}
