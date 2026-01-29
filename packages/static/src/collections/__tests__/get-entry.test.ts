/**
 * getEntry Tests
 */

import { describe, it, expect, beforeEach } from "vitest";
import { z } from "zod";
import {
	getEntry,
	getEntries,
	hasEntry,
	getAllSlugs,
	resolveReferences,
} from "../get-entry";
import { collectionsStore } from "../../vite-plugin/services/collections-store";
import type { ProcessedCollectionConfig, CollectionEntry } from "../types";

// Mock blog schema and config
const blogSchema = z.object({
	title: z.string(),
	date: z.coerce.date(),
});

type BlogData = z.infer<typeof blogSchema>;

const blogConfig: ProcessedCollectionConfig<BlogData> = {
	directory: "content/blog",
	include: "**/*.md",
	type: "content",
	schema: blogSchema,
};

// Helper to create mock entries
function createMockEntry(
	id: string,
	data: Partial<BlogData>,
): CollectionEntry<BlogData> {
	return {
		id,
		slug: id,
		filePath: `/content/blog/${id}.md`,
		data: {
			title: data.title ?? `Title ${id}`,
			date: data.date ?? new Date("2024-01-01"),
		},
		body: `# ${data.title ?? id}\n\nContent here.`,
		render: async () => ({ html: "", headings: [] }),
	};
}

// Extend Collections interface for testing
declare module "../types" {
	interface Collections {
		blog: BlogData;
	}
}

describe("getEntry", () => {
	beforeEach(() => {
		collectionsStore.clear();
		collectionsStore.register("blog", blogConfig);
	});

	describe("by slug", () => {
		it("should find entry by slug", async () => {
			const entries = [
				createMockEntry("hello-world", { title: "Hello World" }),
				createMockEntry("another-post", { title: "Another Post" }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getEntry("blog", "hello-world");

			expect(result).toBeDefined();
			expect(result?.data.title).toBe("Hello World");
		});

		it("should find entry by id when different from slug", async () => {
			const entry = createMockEntry("post-id", { title: "Test" });
			entry.slug = "post-slug";
			collectionsStore.setEntries("blog", [entry]);

			const byId = await getEntry("blog", "post-id");
			const bySlug = await getEntry("blog", "post-slug");

			expect(byId).toBeDefined();
			expect(bySlug).toBeDefined();
			expect(byId?.id).toBe(bySlug?.id);
		});

		it("should return undefined for non-existent slug", async () => {
			collectionsStore.setEntries("blog", [
				createMockEntry("existing", { title: "Exists" }),
			]);

			const result = await getEntry("blog", "non-existent");

			expect(result).toBeUndefined();
		});

		it("should return undefined for empty slug", async () => {
			collectionsStore.setEntries("blog", [
				createMockEntry("post", { title: "Post" }),
			]);

			const result = await getEntry("blog", "");

			expect(result).toBeUndefined();
		});
	});

	describe("by reference", () => {
		it("should find entry by EntryReference", async () => {
			const entries = [
				createMockEntry("hello-world", { title: "Hello World" }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getEntry({
				collection: "blog",
				slug: "hello-world",
			});

			expect(result).toBeDefined();
			expect(result?.data.title).toBe("Hello World");
		});

		it("should return undefined for invalid reference", async () => {
			collectionsStore.setEntries("blog", [
				createMockEntry("post", { title: "Post" }),
			]);

			const result = await getEntry({
				collection: "blog",
				slug: "non-existent",
			});

			expect(result).toBeUndefined();
		});
	});
});

describe("hasEntry", () => {
	beforeEach(() => {
		collectionsStore.clear();
		collectionsStore.register("blog", blogConfig);
	});

	it("should return true for existing entry", async () => {
		collectionsStore.setEntries("blog", [
			createMockEntry("hello-world", { title: "Hello" }),
		]);

		const exists = await hasEntry("blog", "hello-world");

		expect(exists).toBe(true);
	});

	it("should return false for non-existing entry", async () => {
		collectionsStore.setEntries("blog", [
			createMockEntry("post", { title: "Post" }),
		]);

		const exists = await hasEntry("blog", "non-existent");

		expect(exists).toBe(false);
	});
});

describe("getEntries", () => {
	beforeEach(() => {
		collectionsStore.clear();
		collectionsStore.register("blog", blogConfig);
	});

	it("should get multiple entries by slugs", async () => {
		const entries = [
			createMockEntry("post-1", { title: "Post 1" }),
			createMockEntry("post-2", { title: "Post 2" }),
			createMockEntry("post-3", { title: "Post 3" }),
		];
		collectionsStore.setEntries("blog", entries);

		const result = await getEntries("blog", ["post-1", "post-3"]);

		expect(result).toHaveLength(2);
		expect(result[0].id).toBe("post-1");
		expect(result[1].id).toBe("post-3");
	});

	it("should skip non-existent slugs", async () => {
		collectionsStore.setEntries("blog", [
			createMockEntry("post-1", { title: "Post 1" }),
		]);

		const result = await getEntries("blog", ["post-1", "non-existent"]);

		expect(result).toHaveLength(1);
		expect(result[0].id).toBe("post-1");
	});

	it("should return empty array for all non-existent slugs", async () => {
		collectionsStore.setEntries("blog", []);

		const result = await getEntries("blog", ["a", "b", "c"]);

		expect(result).toEqual([]);
	});
});

describe("getAllSlugs", () => {
	beforeEach(() => {
		collectionsStore.clear();
		collectionsStore.register("blog", blogConfig);
	});

	it("should return all slugs", async () => {
		const entries = [
			createMockEntry("post-1", {}),
			createMockEntry("post-2", {}),
			createMockEntry("post-3", {}),
		];
		collectionsStore.setEntries("blog", entries);

		const slugs = await getAllSlugs("blog");

		expect(slugs).toHaveLength(3);
		expect(slugs).toContain("post-1");
		expect(slugs).toContain("post-2");
		expect(slugs).toContain("post-3");
	});

	it("should return empty array for empty collection", async () => {
		const slugs = await getAllSlugs("blog");

		expect(slugs).toEqual([]);
	});
});

describe("resolveReferences", () => {
	beforeEach(() => {
		collectionsStore.clear();
		collectionsStore.register("blog", blogConfig);
	});

	it("should resolve array of references", async () => {
		const entries = [
			createMockEntry("post-1", { title: "Post 1" }),
			createMockEntry("post-2", { title: "Post 2" }),
			createMockEntry("post-3", { title: "Post 3" }),
		];
		collectionsStore.setEntries("blog", entries);

		const references = [
			{ collection: "blog" as const, slug: "post-1" },
			{ collection: "blog" as const, slug: "post-3" },
		];

		const result = await resolveReferences(references);

		expect(result).toHaveLength(2);
		expect(result[0].data.title).toBe("Post 1");
		expect(result[1].data.title).toBe("Post 3");
	});

	it("should skip invalid references", async () => {
		collectionsStore.setEntries("blog", [
			createMockEntry("post-1", { title: "Post 1" }),
		]);

		const references = [
			{ collection: "blog" as const, slug: "post-1" },
			{ collection: "blog" as const, slug: "non-existent" },
		];

		const result = await resolveReferences(references);

		expect(result).toHaveLength(1);
	});

	it("should handle empty references array", async () => {
		const result = await resolveReferences([]);

		expect(result).toEqual([]);
	});
});
