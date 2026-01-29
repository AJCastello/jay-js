/**
 * getCollection Tests
 */

import { describe, it, expect, beforeEach } from "vitest";
import { z } from "zod";
import { getCollection, getCollectionCount, getCollectionValues } from "../get-collection";
import { collectionsStore } from "../../vite-plugin/services/collections-store";
import type { ProcessedCollectionConfig, CollectionEntry } from "../types";

// Mock blog schema and config
const blogSchema = z.object({
	title: z.string(),
	date: z.coerce.date(),
	category: z.string(),
	tags: z.array(z.string()),
	draft: z.boolean().default(false),
	order: z.number().optional(),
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
			category: data.category ?? "general",
			tags: data.tags ?? [],
			draft: data.draft ?? false,
			order: data.order,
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

describe("getCollection", () => {
	beforeEach(() => {
		collectionsStore.clear();
		collectionsStore.register("blog", blogConfig);
	});

	describe("basic usage", () => {
		it("should return all entries when called without filter", async () => {
			const entries = [
				createMockEntry("post-1", { title: "Post 1" }),
				createMockEntry("post-2", { title: "Post 2" }),
				createMockEntry("post-3", { title: "Post 3" }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog");

			expect(result).toHaveLength(3);
			expect(result[0].data.title).toBe("Post 1");
		});

		it("should return empty array for empty collection", async () => {
			const result = await getCollection("blog");

			expect(result).toEqual([]);
		});
	});

	describe("filter function", () => {
		it("should filter entries with function", async () => {
			const entries = [
				createMockEntry("post-1", { title: "Post 1", draft: false }),
				createMockEntry("post-2", { title: "Post 2", draft: true }),
				createMockEntry("post-3", { title: "Post 3", draft: false }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", (entry) => !entry.data.draft);

			expect(result).toHaveLength(2);
			expect(result.every((e) => !e.data.draft)).toBe(true);
		});

		it("should filter by category", async () => {
			const entries = [
				createMockEntry("post-1", { category: "tech" }),
				createMockEntry("post-2", { category: "life" }),
				createMockEntry("post-3", { category: "tech" }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection(
				"blog",
				(entry) => entry.data.category === "tech",
			);

			expect(result).toHaveLength(2);
		});
	});

	describe("options object", () => {
		it("should apply filter from options", async () => {
			const entries = [
				createMockEntry("post-1", { draft: false }),
				createMockEntry("post-2", { draft: true }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", {
				filter: (entry) => !entry.data.draft,
			});

			expect(result).toHaveLength(1);
		});

		it("should apply limit", async () => {
			const entries = [
				createMockEntry("post-1", {}),
				createMockEntry("post-2", {}),
				createMockEntry("post-3", {}),
				createMockEntry("post-4", {}),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", { limit: 2 });

			expect(result).toHaveLength(2);
		});

		it("should apply offset", async () => {
			const entries = [
				createMockEntry("post-1", {}),
				createMockEntry("post-2", {}),
				createMockEntry("post-3", {}),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", { offset: 1 });

			expect(result).toHaveLength(2);
			expect(result[0].id).toBe("post-2");
		});

		it("should apply limit and offset together", async () => {
			const entries = [
				createMockEntry("post-1", {}),
				createMockEntry("post-2", {}),
				createMockEntry("post-3", {}),
				createMockEntry("post-4", {}),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", { offset: 1, limit: 2 });

			expect(result).toHaveLength(2);
			expect(result[0].id).toBe("post-2");
			expect(result[1].id).toBe("post-3");
		});
	});

	describe("sorting", () => {
		it("should sort by single field ascending", async () => {
			const entries = [
				createMockEntry("post-c", { title: "Charlie" }),
				createMockEntry("post-a", { title: "Alpha" }),
				createMockEntry("post-b", { title: "Beta" }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", { sortBy: ["title"] });

			expect(result[0].data.title).toBe("Alpha");
			expect(result[1].data.title).toBe("Beta");
			expect(result[2].data.title).toBe("Charlie");
		});

		it("should sort by single field descending", async () => {
			const entries = [
				createMockEntry("post-a", { title: "Alpha" }),
				createMockEntry("post-c", { title: "Charlie" }),
				createMockEntry("post-b", { title: "Beta" }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", { sortBy: ["-title"] });

			expect(result[0].data.title).toBe("Charlie");
			expect(result[1].data.title).toBe("Beta");
			expect(result[2].data.title).toBe("Alpha");
		});

		it("should sort by date", async () => {
			const entries = [
				createMockEntry("post-2", { date: new Date("2024-02-01") }),
				createMockEntry("post-1", { date: new Date("2024-01-01") }),
				createMockEntry("post-3", { date: new Date("2024-03-01") }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", { sortBy: ["date"] });

			expect(result[0].id).toBe("post-1");
			expect(result[1].id).toBe("post-2");
			expect(result[2].id).toBe("post-3");
		});

		it("should sort by multiple fields", async () => {
			const entries = [
				createMockEntry("post-1", { category: "tech", order: 2 }),
				createMockEntry("post-2", { category: "life", order: 1 }),
				createMockEntry("post-3", { category: "tech", order: 1 }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", {
				sortBy: ["category", "order"],
			});

			expect(result[0].id).toBe("post-2"); // life, 1
			expect(result[1].id).toBe("post-3"); // tech, 1
			expect(result[2].id).toBe("post-1"); // tech, 2
		});
	});

	describe("groupBy", () => {
		it("should group entries by field", async () => {
			const entries = [
				createMockEntry("post-1", { category: "tech" }),
				createMockEntry("post-2", { category: "life" }),
				createMockEntry("post-3", { category: "tech" }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", { groupBy: "category" });

			expect(result).toBeInstanceOf(Map);
			expect(result.get("tech")).toHaveLength(2);
			expect(result.get("life")).toHaveLength(1);
		});

		it("should apply filter before grouping", async () => {
			const entries = [
				createMockEntry("post-1", { category: "tech", draft: false }),
				createMockEntry("post-2", { category: "tech", draft: true }),
				createMockEntry("post-3", { category: "life", draft: false }),
			];
			collectionsStore.setEntries("blog", entries);

			const result = await getCollection("blog", {
				filter: (entry) => !entry.data.draft,
				groupBy: "category",
			});

			expect(result.get("tech")).toHaveLength(1);
			expect(result.get("life")).toHaveLength(1);
		});
	});
});

describe("getCollectionCount", () => {
	beforeEach(() => {
		collectionsStore.clear();
		collectionsStore.register("blog", blogConfig);
	});

	it("should return total count", async () => {
		const entries = [
			createMockEntry("post-1", {}),
			createMockEntry("post-2", {}),
			createMockEntry("post-3", {}),
		];
		collectionsStore.setEntries("blog", entries);

		const count = await getCollectionCount("blog");

		expect(count).toBe(3);
	});

	it("should return filtered count", async () => {
		const entries = [
			createMockEntry("post-1", { draft: false }),
			createMockEntry("post-2", { draft: true }),
			createMockEntry("post-3", { draft: false }),
		];
		collectionsStore.setEntries("blog", entries);

		const count = await getCollectionCount("blog", (e) => !e.data.draft);

		expect(count).toBe(2);
	});
});

describe("getCollectionValues", () => {
	beforeEach(() => {
		collectionsStore.clear();
		collectionsStore.register("blog", blogConfig);
	});

	it("should extract unique values for a field", async () => {
		const entries = [
			createMockEntry("post-1", { category: "tech" }),
			createMockEntry("post-2", { category: "life" }),
			createMockEntry("post-3", { category: "tech" }),
		];
		collectionsStore.setEntries("blog", entries);

		const values = await getCollectionValues("blog", "category");

		expect(values).toHaveLength(2);
		expect(values).toContain("tech");
		expect(values).toContain("life");
	});

	it("should flatten array values", async () => {
		const entries = [
			createMockEntry("post-1", { tags: ["js", "ts"] }),
			createMockEntry("post-2", { tags: ["ts", "react"] }),
		];
		collectionsStore.setEntries("blog", entries);

		const values = await getCollectionValues("blog", "tags");

		expect(values).toHaveLength(3);
		expect(values).toContain("js");
		expect(values).toContain("ts");
		expect(values).toContain("react");
	});
});
