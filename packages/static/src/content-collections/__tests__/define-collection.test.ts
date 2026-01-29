/**
 * Tests for defineCollection and schema validation
 */

import { describe, it, expect } from "vitest";
import { z } from "zod";
import {
	defineCollection,
	validateEntryData,
	preprocessFrontmatter,
	CollectionValidationError,
} from "../schema/define-collection.js";
import {
	reference,
	fields,
	createBlogSchema,
	createDocsSchema,
	createAuthorSchema,
	withComputed,
} from "../schema/validators.js";

describe("defineCollection", () => {
	it("should create a content collection config with schema", () => {
		const schema = z.object({
			title: z.string(),
			date: z.coerce.date(),
		});

		const collection = defineCollection({
			type: "content",
			schema,
		});

		expect(collection.type).toBe("content");
		expect(collection.schema).toBe(schema);
	});

	it("should default to 'content' type when not specified", () => {
		const schema = z.object({ title: z.string() });
		const collection = defineCollection({ schema });

		expect(collection.type).toBe("content");
	});

	it("should create a data collection config", () => {
		const schema = z.object({
			name: z.string(),
			email: z.string().email(),
		});

		const collection = defineCollection({
			type: "data",
			schema,
		});

		expect(collection.type).toBe("data");
	});

	it("should throw error when schema is missing", () => {
		expect(() => {
			// @ts-expect-error Testing missing schema
			defineCollection({});
		}).toThrow("A Zod schema is required");
	});

	it("should throw error when schema is not a Zod type", () => {
		expect(() => {
			// @ts-expect-error Testing invalid schema
			defineCollection({ schema: { title: "string" } });
		}).toThrow("must be a valid Zod schema");
	});

	it("should throw error for invalid collection type", () => {
		const schema = z.object({ title: z.string() });

		expect(() => {
			defineCollection({
				// @ts-expect-error Testing invalid type
				type: "invalid",
				schema,
			});
		}).toThrow("Invalid collection type");
	});

	it("should return a frozen config object", () => {
		const schema = z.object({ title: z.string() });
		const collection = defineCollection({ schema });

		expect(Object.isFrozen(collection)).toBe(true);
	});
});

describe("validateEntryData", () => {
	const blogSchema = z.object({
		title: z.string(),
		date: z.coerce.date(),
		draft: z.boolean().default(false),
		tags: z.array(z.string()).default([]),
	});

	it("should validate and return data matching schema", () => {
		const data = {
			title: "My Post",
			date: "2024-01-15",
		};

		const result = validateEntryData(blogSchema, data, { entryId: "my-post" });

		expect(result.title).toBe("My Post");
		expect(result.date).toBeInstanceOf(Date);
		expect(result.draft).toBe(false);
		expect(result.tags).toEqual([]);
	});

	it("should apply default values", () => {
		const data = {
			title: "Test",
			date: "2024-01-01",
		};

		const result = validateEntryData(blogSchema, data, { entryId: "test" });

		expect(result.draft).toBe(false);
		expect(result.tags).toEqual([]);
	});

	it("should throw CollectionValidationError on invalid data", () => {
		const data = {
			title: 123, // Should be string
			date: "2024-01-01",
		};

		expect(() => {
			validateEntryData(blogSchema, data, { entryId: "invalid" });
		}).toThrow(CollectionValidationError);
	});

	it("should include entry ID and file path in error", () => {
		const data = { title: 123 };

		try {
			validateEntryData(blogSchema, data, {
				entryId: "my-entry",
				filePath: "/content/blog/my-entry.md",
			});
			expect.fail("Should have thrown");
		} catch (error) {
			expect(error).toBeInstanceOf(CollectionValidationError);
			const validationError = error as CollectionValidationError;
			expect(validationError.entryId).toBe("my-entry");
			expect(validationError.filePath).toBe("/content/blog/my-entry.md");
		}
	});

	it("should not throw in non-strict mode", () => {
		const data = { title: 123 };

		const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

		const result = validateEntryData(blogSchema, data, {
			entryId: "test",
			strict: false,
		});

		expect(result.title).toBe(123);
		expect(consoleSpy).toHaveBeenCalled();

		consoleSpy.mockRestore();
	});

	it("should provide formatted issues in error", () => {
		const data = {
			title: 123,
			date: "invalid-date",
		};

		try {
			validateEntryData(blogSchema, data, { entryId: "test" });
		} catch (error) {
			const validationError = error as CollectionValidationError;
			const issues = validationError.getIssues();

			expect(issues.length).toBeGreaterThan(0);
			expect(issues[0]).toHaveProperty("path");
			expect(issues[0]).toHaveProperty("message");
			expect(issues[0]).toHaveProperty("code");
		}
	});
});

describe("preprocessFrontmatter", () => {
	it("should convert ISO date strings to Date objects", () => {
		const data = {
			pubDate: "2024-01-15",
			updatedDate: "2024-01-20T10:30:00Z",
		};

		const result = preprocessFrontmatter(data);

		expect(result.pubDate).toBeInstanceOf(Date);
		expect(result.updatedDate).toBeInstanceOf(Date);
	});

	it("should convert boolean-like strings", () => {
		const data = {
			draft: "true",
			published: "false",
		};

		const result = preprocessFrontmatter(data);

		expect(result.draft).toBe(true);
		expect(result.published).toBe(false);
	});

	it("should trim string values", () => {
		const data = {
			title: "  My Title  ",
			description: "  Some text  ",
		};

		const result = preprocessFrontmatter(data);

		expect(result.title).toBe("My Title");
		expect(result.description).toBe("Some text");
	});

	it("should handle nested objects", () => {
		const data = {
			meta: {
				date: "2024-01-15",
				visible: "true",
			},
		};

		const result = preprocessFrontmatter(data);
		const meta = result.meta as Record<string, unknown>;

		expect(meta.date).toBeInstanceOf(Date);
		expect(meta.visible).toBe(true);
	});

	it("should handle arrays", () => {
		const data = {
			tags: ["  tag1  ", "  tag2  "],
		};

		const result = preprocessFrontmatter(data);

		expect(result.tags).toEqual(["tag1", "tag2"]);
	});

	it("should preserve null and undefined values", () => {
		const data = {
			nullable: null,
			missing: undefined,
		};

		const result = preprocessFrontmatter(data);

		expect(result.nullable).toBeNull();
		expect(result.missing).toBeUndefined();
	});
});

describe("reference", () => {
	it("should create a reference schema", () => {
		const refSchema = reference("authors");

		const result = refSchema.parse({
			collection: "authors",
			id: "john-doe",
		});

		expect(result.collection).toBe("authors");
		expect(result.id).toBe("john-doe");
	});

	it("should reject invalid collection name", () => {
		const refSchema = reference("authors");

		expect(() => {
			refSchema.parse({
				collection: "wrong-collection",
				id: "john-doe",
			});
		}).toThrow();
	});

	it("should require id field", () => {
		const refSchema = reference("authors");

		expect(() => {
			refSchema.parse({ collection: "authors" });
		}).toThrow();
	});
});

describe("fields", () => {
	it("title should require non-empty string", () => {
		const schema = z.object({ title: fields.title() });

		expect(() => schema.parse({ title: "" })).toThrow();
		expect(schema.parse({ title: "  Valid  " })).toEqual({ title: "Valid" });
	});

	it("slug should enforce lowercase with hyphens", () => {
		const schema = z.object({ slug: fields.slug() });

		expect(schema.parse({ slug: "valid-slug" })).toEqual({ slug: "valid-slug" });
		expect(() => schema.parse({ slug: "Invalid Slug" })).toThrow();
	});

	it("date should coerce strings to Date", () => {
		const schema = z.object({ date: fields.date() });

		const result = schema.parse({ date: "2024-01-15" });
		expect(result.date).toBeInstanceOf(Date);
	});

	it("tags should default to empty array", () => {
		const schema = z.object({ tags: fields.tags() });

		expect(schema.parse({})).toEqual({ tags: [] });
	});

	it("draft should default to false", () => {
		const schema = z.object({ draft: fields.draft() });

		expect(schema.parse({})).toEqual({ draft: false });
	});

	it("image should validate URL or path", () => {
		const schema = z.object({ image: fields.image() });

		expect(schema.parse({ image: "/images/hero.jpg" })).toEqual({ image: "/images/hero.jpg" });
		expect(schema.parse({ image: "https://example.com/img.jpg" })).toBeTruthy();
		expect(() => schema.parse({ image: "relative/path.jpg" })).toThrow();
	});
});

describe("createBlogSchema", () => {
	it("should create schema with default blog fields", () => {
		const schema = createBlogSchema();

		const result = schema.parse({
			title: "My Post",
			pubDate: "2024-01-15",
		});

		expect(result.title).toBe("My Post");
		expect(result.pubDate).toBeInstanceOf(Date);
		expect(result.draft).toBe(false);
		expect(result.tags).toEqual([]);
	});

	it("should allow extending with additional fields", () => {
		const schema = createBlogSchema({
			featured: z.boolean().default(false),
			readingTime: z.number().optional(),
		});

		const result = schema.parse({
			title: "My Post",
			pubDate: "2024-01-15",
			featured: true,
			readingTime: 5,
		});

		expect((result as any).featured).toBe(true);
		expect((result as any).readingTime).toBe(5);
	});
});

describe("createDocsSchema", () => {
	it("should create schema with default docs fields", () => {
		const schema = createDocsSchema();

		const result = schema.parse({
			title: "Getting Started",
		});

		expect(result.title).toBe("Getting Started");
		expect(result.order).toBe(0);
		expect(result.draft).toBe(false);
	});
});

describe("createAuthorSchema", () => {
	it("should create schema with default author fields", () => {
		const schema = createAuthorSchema();

		const result = schema.parse({
			name: "John Doe",
		});

		expect(result.name).toBe("John Doe");
	});

	it("should validate email when provided", () => {
		const schema = createAuthorSchema();

		expect(() =>
			schema.parse({
				name: "John",
				email: "invalid-email",
			})
		).toThrow();

		const result = schema.parse({
			name: "John",
			email: "john@example.com",
		});

		expect(result.email).toBe("john@example.com");
	});
});

describe("withComputed", () => {
	it("should add computed fields to schema output", () => {
		const baseSchema = z.object({
			title: z.string(),
			body: z.string(),
		});

		const schema = withComputed(baseSchema, (data) => ({
			slug: data.title.toLowerCase().replace(/\s+/g, "-"),
			wordCount: data.body.split(/\s+/).length,
		}));

		const result = schema.parse({
			title: "My Great Post",
			body: "This is the body text with five words",
		});

		expect(result.title).toBe("My Great Post");
		expect(result.slug).toBe("my-great-post");
		expect(result.wordCount).toBe(8);
	});
});

// Import vi for mocking
import { vi } from "vitest";
