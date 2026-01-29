/**
 * Collections Store Tests
 */

import { describe, it, expect, beforeEach } from "vitest";
import { z } from "zod";
import { CollectionsStore, collectionsStore } from "../collections-store.js";
import type { ProcessedCollectionConfig, CollectionEntry } from "../../../collections/types.js";

describe("CollectionsStore", () => {
	let store: CollectionsStore;

	beforeEach(() => {
		store = new CollectionsStore();
	});

	describe("register", () => {
		it("should register a collection with config", () => {
			const config: ProcessedCollectionConfig<{ title: string }> = {
				directory: "content/blog",
				include: "**/*.md",
				type: "content",
				schema: z.object({ title: z.string() }),
			};

			store.register("blog", config);

			expect(store.has("blog")).toBe(true);
			expect(store.getConfig("blog")).toBeDefined();
			expect(store.getEntries("blog")).toEqual([]);
		});

		it("should register multiple collections", () => {
			const blogConfig: ProcessedCollectionConfig<{ title: string }> = {
				directory: "content/blog",
				include: "**/*.md",
				type: "content",
				schema: z.object({ title: z.string() }),
			};

			const authorsConfig: ProcessedCollectionConfig<{ name: string }> = {
				directory: "content/authors",
				include: "*.json",
				type: "data",
				schema: z.object({ name: z.string() }),
			};

			store.register("blog", blogConfig);
			store.register("authors", authorsConfig);

			expect(store.getNames()).toHaveLength(2);
			expect(store.getNames()).toContain("blog");
			expect(store.getNames()).toContain("authors");
		});
	});

	describe("setEntries", () => {
		it("should set entries for a registered collection", () => {
			const config: ProcessedCollectionConfig<{ title: string }> = {
				directory: "content/blog",
				include: "**/*.md",
				type: "content",
				schema: z.object({ title: z.string() }),
			};

			store.register("blog", config);

			const entries: CollectionEntry<{ title: string }>[] = [
				{
					id: "hello-world",
					slug: "hello-world",
					filePath: "/content/blog/hello-world.md",
					data: { title: "Hello World" },
					body: "# Hello\n\nContent here.",
					render: async () => ({ html: "<h1>Hello</h1>", headings: [] }),
				},
			];

			store.setEntries("blog", entries);

			expect(store.getEntries("blog")).toHaveLength(1);
			expect(store.getEntries("blog")[0].id).toBe("hello-world");
		});

		it("should throw if collection is not registered", () => {
			const entries: CollectionEntry<{ title: string }>[] = [];

			expect(() => store.setEntries("unknown", entries)).toThrow(
				"Collection 'unknown' not registered"
			);
		});
	});

	describe("get", () => {
		it("should return stored collection", () => {
			const config: ProcessedCollectionConfig<{ title: string }> = {
				directory: "content/blog",
				include: "**/*.md",
				type: "content",
				schema: z.object({ title: z.string() }),
			};

			store.register("blog", config);

			const result = store.get("blog");

			expect(result).toBeDefined();
			expect(result?.config.directory).toBe("content/blog");
			expect(result?.entries).toEqual([]);
			expect(result?.updatedAt).toBeGreaterThan(0);
		});

		it("should return undefined for unknown collection", () => {
			expect(store.get("unknown")).toBeUndefined();
		});
	});

	describe("clear", () => {
		it("should clear all collections", () => {
			const config: ProcessedCollectionConfig<{ title: string }> = {
				directory: "content/blog",
				include: "**/*.md",
				type: "content",
				schema: z.object({ title: z.string() }),
			};

			store.register("blog", config);
			store.register("docs", config);
			store.setConfigPath("/path/to/config.ts");

			store.clear();

			expect(store.getNames()).toHaveLength(0);
			expect(store.getConfigPath()).toBeNull();
		});
	});

	describe("remove", () => {
		it("should remove a specific collection", () => {
			const config: ProcessedCollectionConfig<{ title: string }> = {
				directory: "content/blog",
				include: "**/*.md",
				type: "content",
				schema: z.object({ title: z.string() }),
			};

			store.register("blog", config);
			store.register("docs", config);

			const removed = store.remove("blog");

			expect(removed).toBe(true);
			expect(store.has("blog")).toBe(false);
			expect(store.has("docs")).toBe(true);
		});

		it("should return false for unknown collection", () => {
			expect(store.remove("unknown")).toBe(false);
		});
	});

	describe("getStats", () => {
		it("should return stats about the store", () => {
			const blogConfig: ProcessedCollectionConfig<{ title: string }> = {
				directory: "content/blog",
				include: "**/*.md",
				type: "content",
				schema: z.object({ title: z.string() }),
			};

			const authorsConfig: ProcessedCollectionConfig<{ name: string }> = {
				directory: "content/authors",
				include: "*.json",
				type: "data",
				schema: z.object({ name: z.string() }),
			};

			store.register("blog", blogConfig);
			store.register("authors", authorsConfig);

			store.setEntries("blog", [
				{
					id: "post-1",
					slug: "post-1",
					filePath: "/content/blog/post-1.md",
					data: { title: "Post 1" },
					body: "",
					render: async () => ({ html: "", headings: [] }),
				},
				{
					id: "post-2",
					slug: "post-2",
					filePath: "/content/blog/post-2.md",
					data: { title: "Post 2" },
					body: "",
					render: async () => ({ html: "", headings: [] }),
				},
			]);

			const stats = store.getStats();

			expect(stats.collectionCount).toBe(2);
			expect(stats.totalEntries).toBe(2);
			expect(stats.collections).toHaveLength(2);
		});
	});

	describe("configPath", () => {
		it("should set and get config path", () => {
			store.setConfigPath("/path/to/content.config.ts");
			expect(store.getConfigPath()).toBe("/path/to/content.config.ts");
		});
	});
});

describe("collectionsStore singleton", () => {
	beforeEach(() => {
		collectionsStore.clear();
	});

	it("should be a CollectionsStore instance", () => {
		expect(collectionsStore).toBeInstanceOf(CollectionsStore);
	});

	it("should persist data across usages", () => {
		const config: ProcessedCollectionConfig<{ title: string }> = {
			directory: "content/test",
			include: "**/*.md",
			type: "content",
			schema: z.object({ title: z.string() }),
		};

		collectionsStore.register("test", config);
		expect(collectionsStore.has("test")).toBe(true);
	});
});
