/**
 * Virtual Module Resolver
 *
 * Resolves virtual module IDs for Content Collections.
 * This module handles the Vite resolveId hook for virtual modules.
 */

import {
	VIRTUAL_CONFIG_ID,
	VIRTUAL_TYPES_ID,
	extractCollectionName,
	getResolvedId,
	isVirtualContentModule,
} from "./constants.js";

/**
 * Result of resolving a virtual module
 */
export interface ResolveResult {
	/** The resolved ID (with null byte prefix) */
	id: string;
	/** Type of virtual module */
	type: "config" | "types" | "collection";
	/** Collection name (only for collection type) */
	collectionName?: string;
}

/**
 * Virtual Module Resolver
 *
 * Handles resolution of virtual:content/* module IDs
 */
export class VirtualModuleResolver {
	/**
	 * Known collection names
	 * Updated when config is parsed
	 */
	private knownCollections: Set<string> = new Set();

	/**
	 * Register a collection name
	 */
	registerCollection(name: string): void {
		this.knownCollections.add(name);
	}

	/**
	 * Register multiple collection names
	 */
	registerCollections(names: string[]): void {
		for (const name of names) {
			this.knownCollections.add(name);
		}
	}

	/**
	 * Clear all registered collections
	 */
	clearCollections(): void {
		this.knownCollections.clear();
	}

	/**
	 * Get all registered collection names
	 */
	getCollections(): string[] {
		return Array.from(this.knownCollections);
	}

	/**
	 * Check if a collection is registered
	 */
	hasCollection(name: string): boolean {
		return this.knownCollections.has(name);
	}

	/**
	 * Resolve a virtual module ID
	 *
	 * @param id - The module ID to resolve
	 * @returns The resolved result, or null if not a content virtual module
	 */
	resolve(id: string): ResolveResult | null {
		if (!isVirtualContentModule(id)) {
			return null;
		}

		// Handle config module
		if (id === VIRTUAL_CONFIG_ID) {
			return {
				id: getResolvedId(id),
				type: "config",
			};
		}

		// Handle types module
		if (id === VIRTUAL_TYPES_ID) {
			return {
				id: getResolvedId(id),
				type: "types",
			};
		}

		// Try to extract collection name
		const collectionName = extractCollectionName(id);
		if (collectionName) {
			// Optionally validate against known collections
			// For now, we allow any collection name and validate at load time
			return {
				id: getResolvedId(id),
				type: "collection",
				collectionName,
			};
		}

		// Not a valid virtual module pattern
		return null;
	}

	/**
	 * Resolve a module ID for Vite's resolveId hook
	 *
	 * @param id - The module ID to resolve
	 * @returns The resolved ID string, or undefined if not handled
	 */
	resolveId(id: string): string | undefined {
		const result = this.resolve(id);
		return result?.id;
	}
}

/**
 * Singleton instance of the virtual module resolver
 */
export const virtualModuleResolver = new VirtualModuleResolver();
