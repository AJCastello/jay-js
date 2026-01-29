/**
 * @jay-js/static - Content Loaders Tests
 *
 * Tests for Markdown and JSON content loaders.
 */

import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

import {
	MarkdownLoader,
	createMarkdownLoader,
	markdownLoader,
} from "../markdown-loader.js";

import {
	JsonLoader,
	createJsonLoader,
	createDataLoader,
	jsonLoader,
	dataLoader,
} from "../json-loader.js";

import type { LoaderConfig } from "../base-loader.js";

// Helper to create temp directory for tests
async function createTestDir(): Promise<string> {
	const dir = join(tmpdir(), `jay-js-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
	await mkdir(dir, { recursive: true });
	return dir;
}

describe("MarkdownLoader", () => {
	let testDir: string;
	let loader: MarkdownLoader;

	beforeEach(async () => {
		testDir = await createTestDir();
		loader = new MarkdownLoader();
	});

	afterEach(async () => {
		await rm(testDir, { recursive: true, force: true });
	});

	describe("parseMarkdown", () => {
		it("should parse frontmatter and content", () => {
			const content = `---
title: Test Post
date: 2024-01-15
draft: false
---

# Hello World

This is a test post.
`;

			const result = loader.parseMarkdown(content);

			expect(result.frontmatter).toEqual({
				title: "Test Post",
				date: new Date("2024-01-15"), // gray-matter auto-converts dates
				draft: false,
			});
			expect(result.body).toContain("# Hello World");
			expect(result.html).toContain("<h1");
			expect(result.html).toContain("Hello World");
		});

		it("should extract headings", () => {
			const content = `---
title: Test
---

# Heading 1

Some text.

## Heading 2

More text.

### Heading 3
`;

			const result = loader.parseMarkdown(content);

			expect(result.headings).toHaveLength(3);
			expect(result.headings[0]).toEqual({
				depth: 1,
				slug: "heading-1",
				text: "Heading 1",
			});
			expect(result.headings[1]).toEqual({
				depth: 2,
				slug: "heading-2",
				text: "Heading 2",
			});
			expect(result.headings[2]).toEqual({
				depth: 3,
				slug: "heading-3",
				text: "Heading 3",
			});
		});

		it("should handle content without frontmatter", () => {
			const content = "# Just a heading\n\nSome content.";

			const result = loader.parseMarkdown(content);

			expect(result.frontmatter).toEqual({});
			expect(result.body).toBe("# Just a heading\n\nSome content.");
		});
	});

	describe("load", () => {
		it("should load markdown files from directory", async () => {
			// Create test files
			await writeFile(
				join(testDir, "post-1.md"),
				`---
title: Post 1
---

Content 1.
`
			);
			await writeFile(
				join(testDir, "post-2.md"),
				`---
title: Post 2
---

Content 2.
`
			);

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "blog",
				extensions: [".md"],
			};

			const entries = await loader.load(config);

			expect(entries).toHaveLength(2);
			expect(entries.map((e) => e.id).sort()).toEqual(["post-1", "post-2"]);
			expect(entries[0].collection).toBe("blog");
			expect(entries[0].rawData).toHaveProperty("title");
		});

		it("should handle nested directories", async () => {
			const nestedDir = join(testDir, "2024", "01");
			await mkdir(nestedDir, { recursive: true });
			await writeFile(
				join(nestedDir, "nested-post.md"),
				`---
title: Nested Post
---

Nested content.
`
			);

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "blog",
				extensions: [".md"],
			};

			const entries = await loader.load(config);

			expect(entries).toHaveLength(1);
			expect(entries[0].id).toBe("2024/01/nested-post");
			expect(entries[0].slug).toBe("2024/01/nested-post");
		});

		it("should skip hidden directories", async () => {
			const hiddenDir = join(testDir, ".hidden");
			await mkdir(hiddenDir, { recursive: true });
			await writeFile(join(hiddenDir, "secret.md"), "# Secret\n");
			await writeFile(join(testDir, "visible.md"), "# Visible\n");

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "blog",
				extensions: [".md"],
			};

			const entries = await loader.load(config);

			expect(entries).toHaveLength(1);
			expect(entries[0].id).toBe("visible");
		});
	});

	describe("loadEntry", () => {
		it("should load a single entry by ID", async () => {
			await writeFile(
				join(testDir, "my-post.md"),
				`---
title: My Post
---

Content here.
`
			);

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "blog",
				extensions: [".md"],
			};

			const result = await loader.loadEntry("my-post", config);

			expect(result.success).toBe(true);
			expect(result.entry?.id).toBe("my-post");
			expect(result.entry?.rawData).toHaveProperty("title", "My Post");
		});

		it("should return error for missing entry", async () => {
			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "blog",
				extensions: [".md"],
			};

			const result = await loader.loadEntry("nonexistent", config);

			expect(result.success).toBe(false);
			expect(result.error).toContain("not found");
		});
	});

	describe("factory functions", () => {
		it("createMarkdownLoader should create new instance", () => {
			const loader = createMarkdownLoader({ gfm: true });
			expect(loader).toBeInstanceOf(MarkdownLoader);
		});

		it("markdownLoader should be default instance", () => {
			expect(markdownLoader).toBeInstanceOf(MarkdownLoader);
		});
	});
});

describe("JsonLoader", () => {
	let testDir: string;
	let loader: JsonLoader;

	beforeEach(async () => {
		testDir = await createTestDir();
		loader = new JsonLoader();
	});

	afterEach(async () => {
		await rm(testDir, { recursive: true, force: true });
	});

	describe("load", () => {
		it("should load JSON files from directory", async () => {
			await writeFile(
				join(testDir, "author-1.json"),
				JSON.stringify({ name: "John Doe", email: "john@example.com" })
			);
			await writeFile(
				join(testDir, "author-2.json"),
				JSON.stringify({ name: "Jane Doe", email: "jane@example.com" })
			);

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "authors",
				extensions: [".json"],
			};

			const entries = await loader.load(config);

			expect(entries).toHaveLength(2);
			expect(entries.map((e) => e.id).sort()).toEqual(["author-1", "author-2"]);
			expect(entries[0].collection).toBe("authors");
			expect(entries[0].rawData).toHaveProperty("name");
			expect(entries[0].body).toBeUndefined();
		});

		it("should handle nested JSON files", async () => {
			const nestedDir = join(testDir, "team");
			await mkdir(nestedDir, { recursive: true });
			await writeFile(
				join(nestedDir, "member.json"),
				JSON.stringify({ name: "Team Member" })
			);

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "authors",
				extensions: [".json"],
			};

			const entries = await loader.load(config);

			expect(entries).toHaveLength(1);
			expect(entries[0].id).toBe("team/member");
		});
	});

	describe("loadEntry", () => {
		it("should load a single JSON entry by ID", async () => {
			await writeFile(
				join(testDir, "settings.json"),
				JSON.stringify({ theme: "dark", language: "en" })
			);

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "settings",
				extensions: [".json"],
			};

			const result = await loader.loadEntry("settings", config);

			expect(result.success).toBe(true);
			expect(result.entry?.id).toBe("settings");
			expect(result.entry?.rawData).toEqual({ theme: "dark", language: "en" });
		});

		it("should return error for invalid JSON", async () => {
			await writeFile(join(testDir, "invalid.json"), "{ invalid json }");

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "data",
				extensions: [".json"],
			};

			// This should not throw, but the entry should be skipped during load
			const entries = await loader.load(config);
			expect(entries).toHaveLength(0);
		});
	});

	describe("YAML support", () => {
		it("should parse YAML files when enabled", async () => {
			const yamlLoader = new JsonLoader({ parseYaml: true });

			await writeFile(
				join(testDir, "config.yaml"),
				`name: Test Config
version: 1.0
enabled: true
`
			);

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "config",
				extensions: [".yaml"],
			};

			const entries = await yamlLoader.load(config);

			expect(entries).toHaveLength(1);
			expect(entries[0].rawData).toEqual({
				name: "Test Config",
				version: 1.0,
				enabled: true,
			});
		});

		it("should parse YAML arrays", async () => {
			const yamlLoader = new JsonLoader({ parseYaml: true });

			await writeFile(
				join(testDir, "tags.yaml"),
				`tags: [one, two, three]
`
			);

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "tags",
				extensions: [".yaml"],
			};

			const entries = await yamlLoader.load(config);

			expect(entries[0].rawData.tags).toEqual(["one", "two", "three"]);
		});
	});

	describe("factory functions", () => {
		it("createJsonLoader should create new instance", () => {
			const loader = createJsonLoader();
			expect(loader).toBeInstanceOf(JsonLoader);
		});

		it("createDataLoader should create instance with YAML support", async () => {
			const loader = createDataLoader();
			expect(loader).toBeInstanceOf(JsonLoader);

			// Test that YAML is supported
			await writeFile(join(testDir, "test.yaml"), "key: value\n");

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "test",
				extensions: [".yaml"],
			};

			const entries = await loader.load(config);
			expect(entries).toHaveLength(1);
		});

		it("jsonLoader should be default instance", () => {
			expect(jsonLoader).toBeInstanceOf(JsonLoader);
		});

		it("dataLoader should have YAML support", () => {
			expect(dataLoader).toBeInstanceOf(JsonLoader);
		});
	});

	describe("custom parser", () => {
		it("should use custom parser when provided", async () => {
			const customParser = vi.fn().mockReturnValue({ custom: "data" });
			const loader = new JsonLoader({ parser: customParser });

			await writeFile(join(testDir, "custom.json"), "raw content");

			const config: LoaderConfig = {
				baseDir: testDir,
				collection: "custom",
				extensions: [".json"],
			};

			const entries = await loader.load(config);

			expect(customParser).toHaveBeenCalled();
			expect(entries[0].rawData).toEqual({ custom: "data" });
		});
	});
});
