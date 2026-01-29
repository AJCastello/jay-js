/**
 * Virtual Collections Module Tests
 */

import { describe, it, expect, beforeEach } from "vitest";
import { z } from "zod";
import {
	VIRTUAL_COLLECTIONS_PREFIX,
	RESOLVED_COLLECTIONS_PREFIX,
	isVirtualCollectionsModule,
	isResolvedCollectionsModule,
	extractCollectionNameFromId,
	getResolvedCollectionId,
	generateCollectionModuleCode,
	generateTypesDeclaration,
	virtualCollections,
} from "../virtual-collections.js";
import { collectionsStore } from "../../services/collections-store.js";
import type { ProcessedCollectionConfig, CollectionEntry } from "../../../collections/types.js";

describe("Virtual Collections Constants", () => {
	it("should have correct prefix value", () => {
		expect(VIRTUAL_COLLECTIONS_PREFIX).toBe("virtual:collections/");
	});

	it("should have correct resolved prefix value", () => {
		expect(RESOLVED_COLLECTIONS_PREFIX).toBe("\0virtual:collections/");
	});
});

describe("isVirtualCollectionsModule", () => {
	it("should return true for virtual collections modules", () => {
		expect(isVirtualCollectionsModule("virtual:collections/blog")).toBe(true);
		expect(isVirtualCollectionsModule("virtual:collections/system")).toBe(true);
		expect(isVirtualCollectionsModule("virtual:collections/my-collection")).toBe(true);
	});

	it("should return false for other modules", () => {
		expect(isVirtualCollectionsModule("virtual:content/blog")).toBe(false);
		expect(isVirtualCollectionsModule("./my-module")).toBe(false);
		expect(isVirtualCollectionsModule("@jay-js/static")).toBe(false);
	});
});

describe("isResolvedCollectionsModule", () => {
	it("should return true for resolved virtual collections modules", () => {
		expect(isResolvedCollectionsModule("\0virtual:collections/blog")).toBe(true);
		expect(isResolvedCollectionsModule("\0virtual:collections/system")).toBe(true);
	});

	it("should return false for unresolved modules", () => {
		expect(isResolvedCollectionsModule("virtual:collections/blog")).toBe(false);
		expect(isResolvedCollectionsModule("\0virtual:content/blog")).toBe(false);
	});
});

describe("extractCollectionNameFromId", () => {
	it("should extract name from virtual module ID", () => {
		expect(extractCollectionNameFromId("virtual:collections/blog")).toBe("blog");
		expect(extractCollectionNameFromId("virtual:collections/my-system")).toBe("my-system");
	});

	it("should extract name from resolved module ID", () => {
		expect(extractCollectionNameFromId("\0virtual:collections/blog")).toBe("blog");
		expect(extractCollectionNameFromId("\0virtual:collections/system")).toBe("system");
	});

	it("should return null for invalid IDs", () => {
		expect(extractCollectionNameFromId("virtual:content/blog")).toBeNull();
		expect(extractCollectionNameFromId("./module")).toBeNull();
		expect(extractCollectionNameFromId("virtual:collections/")).toBeNull();
	});
});

describe("getResolvedCollectionId", () => {
	it("should add null byte prefix", () => {
		expect(getResolvedCollectionId("virtual:collections/blog")).toBe(
			"\0virtual:collections/blog"
		);
	});
});

describe("generateCollectionModuleCode", () => {
	beforeEach(() => {
		collectionsStore.clear();
	});

	it("should generate warning code for unknown collection", () => {
		const code = generateCollectionModuleCode("unknown");

		expect(code).toContain('Collection not found');
		expect(code).toContain('console.warn');
		expect(code).toContain('export const entries = []');
	});

	it("should generate module code for registered collection", () => {
		const config: ProcessedCollectionConfig<{ title: string }> = {
			directory: "content/blog",
			include: "**/*.md",
			type: "content",
			schema: z.object({ title: z.string() }),
		};

		collectionsStore.register("blog", config);
		collectionsStore.setEntries("blog", [
			{
				id: "hello-world",
				slug: "hello-world",
				filePath: "/content/blog/hello-world.md",
				data: { title: "Hello World" },
				body: "Content here",
				render: async () => ({ html: "", headings: [] }),
			},
		]);

		const code = generateCollectionModuleCode("blog");

		expect(code).toContain("virtual:collections/blog");
		expect(code).toContain("Collection type: content");
		expect(code).toContain("Entry count: 1");
		expect(code).toContain("hello-world");
		expect(code).toContain("export function getCollection");
		expect(code).toContain("export function getEntry");
		expect(code).toContain("export function hasEntry");
		expect(code).toContain("export function getAllSlugs");
		expect(code).toContain("export function getCount");
		expect(code).toContain("export default entries");
	});

	it("should generate empty entries for collection without entries", () => {
		const config: ProcessedCollectionConfig<{ title: string }> = {
			directory: "content/empty",
			include: "**/*.md",
			type: "content",
			schema: z.object({ title: z.string() }),
		};

		collectionsStore.register("empty", config);

		const code = generateCollectionModuleCode("empty");

		expect(code).toContain("Entry count: 0");
		expect(code).toContain("const entries = []");
	});
});

describe("generateTypesDeclaration", () => {
	it("should generate TypeScript declarations for collections", () => {
		const types = generateTypesDeclaration(["blog", "authors"]);

		expect(types).toContain("declare module 'virtual:collections/blog'");
		expect(types).toContain("declare module 'virtual:collections/authors'");
		expect(types).toContain("export interface Entry");
		expect(types).toContain("export function getCollection");
		expect(types).toContain("export function getEntry");
	});

	it("should handle empty collection list", () => {
		const types = generateTypesDeclaration([]);

		expect(types).toContain("Auto-generated by @jay-js/static");
		expect(types).not.toContain("declare module");
	});
});

describe("virtualCollections namespace", () => {
	it("should export all utilities", () => {
		expect(virtualCollections.isVirtualModule).toBe(isVirtualCollectionsModule);
		expect(virtualCollections.isResolvedModule).toBe(isResolvedCollectionsModule);
		expect(virtualCollections.extractName).toBe(extractCollectionNameFromId);
		expect(virtualCollections.generateCode).toBe(generateCollectionModuleCode);
		expect(virtualCollections.generateTypes).toBe(generateTypesDeclaration);
		expect(virtualCollections.PREFIX).toBe(VIRTUAL_COLLECTIONS_PREFIX);
		expect(virtualCollections.RESOLVED_PREFIX).toBe(RESOLVED_COLLECTIONS_PREFIX);
	});
});
