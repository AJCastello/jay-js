/**
 * @jay-js/static - defineCollection Tests
 *
 * Tests for the defineCollection factory function.
 */

import { describe, it, expect } from "vitest";
import { z } from "zod";
import { defineCollection, defineCollections } from "../define-collection";

describe("defineCollection", () => {
	describe("basic usage", () => {
		it("should create a collection with directory and schema", () => {
			const schema = z.object({
				title: z.string(),
				date: z.coerce.date(),
			});

			const result = defineCollection({
				directory: "content/blog",
				schema,
			});

			expect(result.directory).toBe("content/blog");
			expect(result.schema).toBe(schema);
			expect(result.include).toBe("**/*.md");
			expect(result.type).toBe("content");
		});

		it("should accept custom include pattern", () => {
			const schema = z.object({ title: z.string() });

			const result = defineCollection({
				directory: "content/docs",
				include: "**/*.mdx",
				schema,
			});

			expect(result.include).toBe("**/*.mdx");
			expect(result.type).toBe("content");
		});

		it("should normalize directory paths", () => {
			const schema = z.object({ title: z.string() });

			expect(
				defineCollection({
					directory: "/content/blog/",
					schema,
				}).directory,
			).toBe("content/blog");

			expect(
				defineCollection({
					directory: "///content///blog///",
					schema,
				}).directory,
			).toBe("content///blog");

			expect(
				defineCollection({
					directory: "content\\blog",
					schema,
				}).directory,
			).toBe("content/blog");
		});
	});

	describe("collection type inference", () => {
		it("should infer content type for markdown patterns", () => {
			const schema = z.object({ title: z.string() });

			expect(
				defineCollection({
					directory: "content/blog",
					include: "**/*.md",
					schema,
				}).type,
			).toBe("content");

			expect(
				defineCollection({
					directory: "content/blog",
					include: "**/*.mdx",
					schema,
				}).type,
			).toBe("content");

			expect(
				defineCollection({
					directory: "content/blog",
					schema,
				}).type,
			).toBe("content");
		});

		it("should infer data type for JSON patterns", () => {
			const schema = z.object({ name: z.string() });

			expect(
				defineCollection({
					directory: "content/authors",
					include: "*.json",
					schema,
				}).type,
			).toBe("data");
		});

		it("should infer data type for YAML patterns", () => {
			const schema = z.object({ name: z.string() });

			expect(
				defineCollection({
					directory: "content/config",
					include: "**/*.yaml",
					schema,
				}).type,
			).toBe("data");

			expect(
				defineCollection({
					directory: "content/config",
					include: "**/*.yml",
					schema,
				}).type,
			).toBe("data");
		});
	});

	describe("validation", () => {
		it("should throw if directory is missing", () => {
			const schema = z.object({ title: z.string() });

			expect(() =>
				defineCollection({
					// @ts-expect-error - Testing runtime validation
					schema,
				}),
			).toThrow("'directory' is required");
		});

		it("should throw if directory is empty string", () => {
			const schema = z.object({ title: z.string() });

			expect(() =>
				defineCollection({
					directory: "",
					schema,
				}),
			).toThrow("'directory' is required");
		});

		it("should throw if directory is whitespace only", () => {
			const schema = z.object({ title: z.string() });

			expect(() =>
				defineCollection({
					directory: "   ",
					schema,
				}),
			).toThrow("cannot be an empty or whitespace-only string");
		});

		it("should throw if schema is missing", () => {
			expect(() =>
				defineCollection({
					directory: "content/blog",
					// @ts-expect-error - Testing runtime validation
					schema: undefined,
				}),
			).toThrow("'schema' is required");
		});

		it("should throw if schema is not a Zod schema", () => {
			expect(() =>
				defineCollection({
					directory: "content/blog",
					// @ts-expect-error - Testing runtime validation
					schema: { foo: "bar" },
				}),
			).toThrow("must be a Zod schema");
		});

		it("should throw if include is not a string", () => {
			const schema = z.object({ title: z.string() });

			expect(() =>
				defineCollection({
					directory: "content/blog",
					// @ts-expect-error - Testing runtime validation
					include: 123,
					schema,
				}),
			).toThrow("'include' must be a string");
		});
	});

	describe("schema type inference", () => {
		it("should preserve schema type for validation", () => {
			const schema = z.object({
				title: z.string(),
				count: z.number(),
			});

			const collection = defineCollection({
				directory: "content/test",
				schema,
			});

			// Test that schema can still parse
			const result = collection.schema.parse({
				title: "Hello",
				count: 42,
			});

			expect(result.title).toBe("Hello");
			expect(result.count).toBe(42);
		});

		it("should work with complex nested schemas", () => {
			const schema = z.object({
				title: z.string(),
				author: z.object({
					name: z.string(),
					email: z.string().email(),
				}),
				tags: z.array(z.string()),
				metadata: z.record(z.unknown()).optional(),
			});

			const collection = defineCollection({
				directory: "content/articles",
				schema,
			});

			const data = {
				title: "Test Article",
				author: {
					name: "John",
					email: "john@example.com",
				},
				tags: ["typescript", "testing"],
			};

			const result = collection.schema.parse(data);
			expect(result.title).toBe("Test Article");
			expect(result.author.name).toBe("John");
			expect(result.tags).toHaveLength(2);
		});

		it("should work with schemas using defaults", () => {
			const schema = z.object({
				title: z.string(),
				draft: z.boolean().default(false),
				priority: z.number().default(0),
			});

			const collection = defineCollection({
				directory: "content/posts",
				schema,
			});

			const result = collection.schema.parse({ title: "My Post" });
			expect(result.draft).toBe(false);
			expect(result.priority).toBe(0);
		});

		it("should work with date coercion", () => {
			const schema = z.object({
				title: z.string(),
				date: z.coerce.date(),
			});

			const collection = defineCollection({
				directory: "content/posts",
				schema,
			});

			const result = collection.schema.parse({
				title: "Test",
				date: "2024-01-15",
			});

			expect(result.date).toBeInstanceOf(Date);
			expect(result.date.getFullYear()).toBe(2024);
		});
	});
});

describe("defineCollections", () => {
	it("should create multiple collections at once", () => {
		const result = defineCollections({
			blog: {
				directory: "content/blog",
				schema: z.object({ title: z.string() }),
			},
			authors: {
				directory: "content/authors",
				include: "*.json",
				schema: z.object({ name: z.string() }),
			},
		});

		expect(result.blog.directory).toBe("content/blog");
		expect(result.blog.type).toBe("content");

		expect(result.authors.directory).toBe("content/authors");
		expect(result.authors.type).toBe("data");
	});

	it("should validate each collection individually", () => {
		expect(() =>
			defineCollections({
				valid: {
					directory: "content/valid",
					schema: z.object({ title: z.string() }),
				},
				invalid: {
					// @ts-expect-error - Testing runtime validation
					directory: "",
					schema: z.object({ name: z.string() }),
				},
			}),
		).toThrow("'directory' is required");
	});
});
