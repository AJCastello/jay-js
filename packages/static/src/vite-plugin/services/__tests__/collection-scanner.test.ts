/**
 * Collection Scanner Tests
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { z } from "zod";
import {
	generateSlug,
	generateId,
	slugify,
	getFilesRecursively,
	parseFrontmatter,
	validateData,
	processFile,
	scanCollection,
	CollectionScanner,
	createCollectionScanner,
} from "../collection-scanner";
import type { ProcessedCollectionConfig } from "../../../collections/types";

// Temporary directory for tests
let testDir: string;

beforeEach(() => {
	testDir = join(tmpdir(), `collection-scanner-test-${Date.now()}`);
	mkdirSync(testDir, { recursive: true });
});

afterEach(() => {
	try {
		rmSync(testDir, { recursive: true, force: true });
	} catch {
		// Ignore cleanup errors
	}
});

describe("slugify", () => {
	it("should convert to lowercase", () => {
		expect(slugify("Hello World")).toBe("hello-world");
	});

	it("should replace spaces with hyphens", () => {
		expect(slugify("hello world")).toBe("hello-world");
	});

	it("should remove special characters", () => {
		expect(slugify("Hello, World!")).toBe("hello-world");
	});

	it("should handle multiple spaces/hyphens", () => {
		expect(slugify("hello   world")).toBe("hello-world");
		expect(slugify("hello---world")).toBe("hello-world");
	});

	it("should trim leading/trailing hyphens", () => {
		expect(slugify("-hello world-")).toBe("hello-world");
	});

	it("should handle underscores", () => {
		expect(slugify("hello_world")).toBe("hello-world");
	});
});

describe("generateSlug", () => {
	describe("flat format", () => {
		it("should create flat slug from path", () => {
			expect(generateSlug("router/overview.md", "flat")).toBe("router-overview");
		});

		it("should handle deeply nested paths", () => {
			expect(generateSlug("api/v1/users/create.md", "flat")).toBe(
				"api-v1-users-create"
			);
		});

		it("should handle single file", () => {
			expect(generateSlug("overview.md", "flat")).toBe("overview");
		});
	});

	describe("nested format", () => {
		it("should preserve path structure", () => {
			expect(generateSlug("router/overview.md", "nested")).toBe(
				"router/overview"
			);
		});

		it("should slugify each segment", () => {
			expect(generateSlug("API Guide/User Auth.md", "nested")).toBe(
				"api-guide/user-auth"
			);
		});
	});

	describe("filename-only format", () => {
		it("should use only filename", () => {
			expect(generateSlug("router/overview.md", "filename-only")).toBe(
				"overview"
			);
		});

		it("should handle nested paths", () => {
			expect(generateSlug("api/v1/users/create.md", "filename-only")).toBe(
				"create"
			);
		});
	});
});

describe("generateId", () => {
	it("should normalize path to lowercase", () => {
		expect(generateId("Router/Overview.md")).toBe("router/overview");
	});

	it("should remove extension", () => {
		expect(generateId("router/overview.md")).toBe("router/overview");
	});

	it("should normalize separators", () => {
		expect(generateId("router\\overview.md")).toBe("router/overview");
	});
});

describe("getFilesRecursively", () => {
	it("should find files in root directory", () => {
		writeFileSync(join(testDir, "file1.md"), "# Test 1");
		writeFileSync(join(testDir, "file2.md"), "# Test 2");

		const files = getFilesRecursively(testDir, testDir);

		expect(files).toHaveLength(2);
		expect(files.map((f) => f.slug).sort()).toEqual(["file1", "file2"]);
	});

	it("should find files in subdirectories", () => {
		mkdirSync(join(testDir, "subdir"));
		writeFileSync(join(testDir, "subdir", "nested.md"), "# Nested");

		const files = getFilesRecursively(testDir, testDir);

		expect(files).toHaveLength(1);
		expect(files[0].relativePath).toBe("subdir/nested.md");
		expect(files[0].slug).toBe("subdir-nested");
	});

	it("should skip hidden directories by default", () => {
		mkdirSync(join(testDir, ".hidden"));
		writeFileSync(join(testDir, ".hidden", "secret.md"), "# Secret");
		writeFileSync(join(testDir, "visible.md"), "# Visible");

		const files = getFilesRecursively(testDir, testDir);

		expect(files).toHaveLength(1);
		expect(files[0].slug).toBe("visible");
	});

	it("should include hidden directories when option is set", () => {
		mkdirSync(join(testDir, ".hidden"));
		writeFileSync(join(testDir, ".hidden", "secret.md"), "# Secret");
		writeFileSync(join(testDir, "visible.md"), "# Visible");

		const files = getFilesRecursively(testDir, testDir, {
			includeHidden: true,
		});

		expect(files).toHaveLength(2);
	});

	it("should filter by extension", () => {
		writeFileSync(join(testDir, "file.md"), "# Markdown");
		writeFileSync(join(testDir, "file.json"), '{"key": "value"}');
		writeFileSync(join(testDir, "file.txt"), "Plain text");

		const mdFiles = getFilesRecursively(testDir, testDir, {
			extensions: [".md"],
		});

		expect(mdFiles).toHaveLength(1);
		expect(mdFiles[0].extension).toBe("md");
	});

	it("should include file metadata", () => {
		writeFileSync(join(testDir, "test.md"), "# Test");

		const files = getFilesRecursively(testDir, testDir);

		expect(files[0]).toMatchObject({
			absolutePath: expect.stringContaining("test.md"),
			relativePath: "test.md",
			slug: "test",
			id: "test",
			extension: "md",
		});
	});
});

describe("parseFrontmatter", () => {
	it("should parse valid frontmatter", () => {
		const content = `---
title: Hello World
date: 2024-01-15
---

# Content here`;

		const result = parseFrontmatter(content, "test.md");

		expect(result).not.toHaveProperty("error");
		expect(result).toHaveProperty("data");
		expect(result).toHaveProperty("body");

		if (!("error" in result)) {
			expect(result.data.title).toBe("Hello World");
			expect(result.body).toBe("# Content here");
		}
	});

	it("should handle content without frontmatter", () => {
		const content = "# Just content\n\nNo frontmatter here.";

		const result = parseFrontmatter(content, "test.md");

		expect(result).not.toHaveProperty("error");
		if (!("error" in result)) {
			expect(result.data).toEqual({});
			expect(result.body).toContain("# Just content");
		}
	});

	it("should return error for invalid YAML", () => {
		const content = `---
title: "unclosed string
---

Content`;

		const result = parseFrontmatter(content, "test.md");

		expect(result).toHaveProperty("error");
		if ("error" in result) {
			expect(result.error.type).toBe("parse");
		}
	});
});

describe("validateData", () => {
	const schema = z.object({
		title: z.string(),
		count: z.number(),
	});

	it("should validate matching data", () => {
		const data = { title: "Test", count: 42 };

		const result = validateData(data, schema, "test.md");

		expect(result).not.toHaveProperty("error");
		if (!("error" in result)) {
			expect(result.data.title).toBe("Test");
			expect(result.data.count).toBe(42);
		}
	});

	it("should return error for invalid data", () => {
		const data = { title: "Test", count: "not a number" };

		const result = validateData(data, schema, "test.md");

		expect(result).toHaveProperty("error");
		if ("error" in result) {
			expect(result.error.type).toBe("validation");
			expect(result.error.message).toContain("count");
		}
	});

	it("should return error for missing required fields", () => {
		const data = { title: "Test" };

		const result = validateData(data, schema, "test.md");

		expect(result).toHaveProperty("error");
		if ("error" in result) {
			expect(result.error.type).toBe("validation");
		}
	});
});

describe("processFile", () => {
	it("should process markdown file", () => {
		const mdContent = `---
title: Test Post
---

# Hello World`;

		writeFileSync(join(testDir, "test.md"), mdContent);

		const fileInfo = {
			absolutePath: join(testDir, "test.md"),
			relativePath: "test.md",
			slug: "test",
			id: "test",
			extension: "md",
		};

		const result = processFile(fileInfo, "blog");

		expect(result).not.toHaveProperty("error");
		if (!("error" in result)) {
			expect(result.id).toBe("test");
			expect(result.slug).toBe("test");
			expect(result.data).toEqual({ title: "Test Post" });
			expect(result.body).toBe("# Hello World");
			expect(typeof result.render).toBe("function");
		}
	});

	it("should process JSON file", () => {
		const jsonContent = JSON.stringify({ name: "John", age: 30 });

		writeFileSync(join(testDir, "author.json"), jsonContent);

		const fileInfo = {
			absolutePath: join(testDir, "author.json"),
			relativePath: "author.json",
			slug: "author",
			id: "author",
			extension: "json",
		};

		const result = processFile(fileInfo, "authors");

		expect(result).not.toHaveProperty("error");
		if (!("error" in result)) {
			expect(result.data).toEqual({ name: "John", age: 30 });
			expect(result.body).toBe("");
		}
	});

	it("should validate with schema", () => {
		const mdContent = `---
title: Valid Post
count: 5
---

Content`;

		writeFileSync(join(testDir, "valid.md"), mdContent);

		const schema = z.object({
			title: z.string(),
			count: z.number(),
		});

		const fileInfo = {
			absolutePath: join(testDir, "valid.md"),
			relativePath: "valid.md",
			slug: "valid",
			id: "valid",
			extension: "md",
		};

		const result = processFile(fileInfo, "blog", schema);

		expect(result).not.toHaveProperty("error");
		if (!("error" in result)) {
			expect(result.data.title).toBe("Valid Post");
			expect(result.data.count).toBe(5);
		}
	});

	it("should return error for schema violation", () => {
		const mdContent = `---
title: Invalid Post
count: "not a number"
---

Content`;

		writeFileSync(join(testDir, "invalid.md"), mdContent);

		const schema = z.object({
			title: z.string(),
			count: z.number(),
		});

		const fileInfo = {
			absolutePath: join(testDir, "invalid.md"),
			relativePath: "invalid.md",
			slug: "invalid",
			id: "invalid",
			extension: "md",
		};

		const result = processFile(fileInfo, "blog", schema);

		expect(result).toHaveProperty("error");
		if ("error" in result) {
			expect(result.error.type).toBe("validation");
		}
	});
});

describe("scanCollection", () => {
	it("should scan a collection directory", () => {
		// Create test files
		mkdirSync(join(testDir, "content", "blog"), { recursive: true });
		writeFileSync(
			join(testDir, "content", "blog", "post1.md"),
			"---\ntitle: Post 1\n---\n\nContent 1"
		);
		writeFileSync(
			join(testDir, "content", "blog", "post2.md"),
			"---\ntitle: Post 2\n---\n\nContent 2"
		);

		const config: ProcessedCollectionConfig<{ title: string }> = {
			directory: "content/blog",
			include: "**/*.md",
			type: "content",
			schema: z.object({ title: z.string() }),
		};

		const result = scanCollection(config, "blog", testDir);

		expect(result.totalFiles).toBe(2);
		expect(result.processedCount).toBe(2);
		expect(result.entries).toHaveLength(2);
		expect(result.errors).toHaveLength(0);
	});

	it("should handle nested directories", () => {
		mkdirSync(join(testDir, "content", "docs", "api"), { recursive: true });
		writeFileSync(
			join(testDir, "content", "docs", "intro.md"),
			"---\ntitle: Intro\n---\n\nIntro content"
		);
		writeFileSync(
			join(testDir, "content", "docs", "api", "methods.md"),
			"---\ntitle: Methods\n---\n\nMethods content"
		);

		const config: ProcessedCollectionConfig<{ title: string }> = {
			directory: "content/docs",
			include: "**/*.md",
			type: "content",
			schema: z.object({ title: z.string() }),
		};

		const result = scanCollection(config, "docs", testDir);

		expect(result.entries).toHaveLength(2);

		const slugs = result.entries.map((e) => e.slug);
		expect(slugs).toContain("intro");
		expect(slugs).toContain("api-methods");
	});

	it("should collect errors without stopping", () => {
		mkdirSync(join(testDir, "content", "mixed"), { recursive: true });
		writeFileSync(
			join(testDir, "content", "mixed", "valid.md"),
			"---\ntitle: Valid\ncount: 5\n---\n\nContent"
		);
		writeFileSync(
			join(testDir, "content", "mixed", "invalid.md"),
			"---\ntitle: Invalid\ncount: not-a-number\n---\n\nContent"
		);

		const config: ProcessedCollectionConfig<{
			title: string;
			count: number;
		}> = {
			directory: "content/mixed",
			include: "**/*.md",
			type: "content",
			schema: z.object({
				title: z.string(),
				count: z.number(),
			}),
		};

		const result = scanCollection(config, "mixed", testDir);

		expect(result.totalFiles).toBe(2);
		expect(result.processedCount).toBe(1);
		expect(result.entries).toHaveLength(1);
		expect(result.errors).toHaveLength(1);
		expect(result.errors[0].type).toBe("validation");
	});
});

describe("CollectionScanner", () => {
	it("should create scanner instance", () => {
		const scanner = new CollectionScanner(testDir);
		expect(scanner).toBeInstanceOf(CollectionScanner);
	});

	it("should scan single collection", () => {
		mkdirSync(join(testDir, "content", "blog"), { recursive: true });
		writeFileSync(
			join(testDir, "content", "blog", "post.md"),
			"---\ntitle: Test\n---\n\nContent"
		);

		const scanner = new CollectionScanner(testDir);
		const config: ProcessedCollectionConfig<{ title: string }> = {
			directory: "content/blog",
			include: "**/*.md",
			type: "content",
			schema: z.object({ title: z.string() }),
		};

		const result = scanner.scan(config, "blog");

		expect(result.entries).toHaveLength(1);
	});

	it("should scan multiple collections", () => {
		mkdirSync(join(testDir, "content", "blog"), { recursive: true });
		mkdirSync(join(testDir, "content", "docs"), { recursive: true });
		writeFileSync(join(testDir, "content", "blog", "post.md"), "---\ntitle: Post\n---\n\nContent");
		writeFileSync(join(testDir, "content", "docs", "guide.md"), "---\ntitle: Guide\n---\n\nContent");

		const scanner = createCollectionScanner(testDir);
		const collections = {
			blog: {
				directory: "content/blog",
				include: "**/*.md",
				type: "content" as const,
				schema: z.object({ title: z.string() }),
			},
			docs: {
				directory: "content/docs",
				include: "**/*.md",
				type: "content" as const,
				schema: z.object({ title: z.string() }),
			},
		};

		const results = scanner.scanAll(collections);

		expect(results.size).toBe(2);
		expect(results.get("blog")?.entries).toHaveLength(1);
		expect(results.get("docs")?.entries).toHaveLength(1);
	});
});
