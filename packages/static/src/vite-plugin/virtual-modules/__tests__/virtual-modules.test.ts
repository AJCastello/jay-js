/**
 * @jay-js/static - Virtual Modules Tests
 *
 * Tests for the Content Collections virtual module system.
 */

import { describe, expect, it, beforeEach } from "vitest";
import { z } from "zod";

// Constants
import {
	VIRTUAL_PREFIX,
	VIRTUAL_CONFIG_ID,
	VIRTUAL_TYPES_ID,
	RESOLVED_PREFIX,
	getResolvedId,
	isVirtualContentModule,
	isResolvedVirtualModule,
	getOriginalId,
	extractCollectionName,
	buildCollectionModuleId,
} from "../constants.js";

// Resolver
import {
	VirtualModuleResolver,
	virtualModuleResolver,
} from "../virtual-module-resolver.js";

// Code generators
import {
	generateConfigModule,
	generateCollectionModule,
	generateEmptyCollectionModule,
	generateUnknownCollectionModule,
} from "../collection-module-generator.js";

// Types generators
import {
	generateTypesModule,
	generateDeclarationFile,
	zodToTsType,
} from "../types-generator.js";

describe("Virtual Module Constants", () => {
	it("should have correct prefix values", () => {
		expect(VIRTUAL_PREFIX).toBe("virtual:content");
		expect(VIRTUAL_CONFIG_ID).toBe("virtual:content/config");
		expect(VIRTUAL_TYPES_ID).toBe("virtual:content/types");
		expect(RESOLVED_PREFIX).toBe("\0virtual:content");
	});

	it("should generate resolved ID with null byte prefix", () => {
		expect(getResolvedId("virtual:content/blog")).toBe("\0virtual:content/blog");
		expect(getResolvedId(VIRTUAL_CONFIG_ID)).toBe("\0virtual:content/config");
	});

	it("should identify virtual content modules", () => {
		expect(isVirtualContentModule("virtual:content/blog")).toBe(true);
		expect(isVirtualContentModule("virtual:content/config")).toBe(true);
		expect(isVirtualContentModule("virtual:other/module")).toBe(false);
		expect(isVirtualContentModule("./some-file.ts")).toBe(false);
	});

	it("should identify resolved virtual modules", () => {
		expect(isResolvedVirtualModule("\0virtual:content/blog")).toBe(true);
		expect(isResolvedVirtualModule("virtual:content/blog")).toBe(false);
	});

	it("should get original ID from resolved ID", () => {
		expect(getOriginalId("\0virtual:content/blog")).toBe("virtual:content/blog");
	});

	it("should extract collection name from module ID", () => {
		expect(extractCollectionName("virtual:content/blog")).toBe("blog");
		expect(extractCollectionName("virtual:content/authors")).toBe("authors");
		expect(extractCollectionName("virtual:content/my-posts")).toBe("my-posts");
		expect(extractCollectionName("\0virtual:content/blog")).toBe("blog");
		expect(extractCollectionName("virtual:content/config")).toBe(null);
		expect(extractCollectionName("virtual:content/types")).toBe(null);
	});

	it("should build collection module ID", () => {
		expect(buildCollectionModuleId("blog")).toBe("virtual:content/blog");
		expect(buildCollectionModuleId("my-docs")).toBe("virtual:content/my-docs");
	});
});

describe("VirtualModuleResolver", () => {
	let resolver: VirtualModuleResolver;

	beforeEach(() => {
		resolver = new VirtualModuleResolver();
	});

	describe("collection registration", () => {
		it("should register single collection", () => {
			resolver.registerCollection("blog");
			expect(resolver.hasCollection("blog")).toBe(true);
			expect(resolver.getCollections()).toContain("blog");
		});

		it("should register multiple collections", () => {
			resolver.registerCollections(["blog", "authors", "docs"]);
			expect(resolver.getCollections()).toHaveLength(3);
			expect(resolver.hasCollection("blog")).toBe(true);
			expect(resolver.hasCollection("authors")).toBe(true);
			expect(resolver.hasCollection("docs")).toBe(true);
		});

		it("should clear collections", () => {
			resolver.registerCollections(["blog", "authors"]);
			resolver.clearCollections();
			expect(resolver.getCollections()).toHaveLength(0);
		});
	});

	describe("resolve", () => {
		it("should resolve config module", () => {
			const result = resolver.resolve("virtual:content/config");
			expect(result).toEqual({
				id: "\0virtual:content/config",
				type: "config",
			});
		});

		it("should resolve types module", () => {
			const result = resolver.resolve("virtual:content/types");
			expect(result).toEqual({
				id: "\0virtual:content/types",
				type: "types",
			});
		});

		it("should resolve collection module", () => {
			const result = resolver.resolve("virtual:content/blog");
			expect(result).toEqual({
				id: "\0virtual:content/blog",
				type: "collection",
				collectionName: "blog",
			});
		});

		it("should return null for non-virtual modules", () => {
			expect(resolver.resolve("./my-file.ts")).toBe(null);
			expect(resolver.resolve("lodash")).toBe(null);
		});

		it("should return null for invalid virtual module patterns", () => {
			expect(resolver.resolve("virtual:content/")).toBe(null);
			expect(resolver.resolve("virtual:content/123invalid")).toBe(null);
		});
	});

	describe("resolveId", () => {
		it("should return resolved ID string", () => {
			expect(resolver.resolveId("virtual:content/blog")).toBe("\0virtual:content/blog");
		});

		it("should return undefined for non-virtual modules", () => {
			expect(resolver.resolveId("./file.ts")).toBe(undefined);
		});
	});
});

describe("Singleton virtualModuleResolver", () => {
	it("should be a VirtualModuleResolver instance", () => {
		expect(virtualModuleResolver).toBeInstanceOf(VirtualModuleResolver);
	});
});

describe("Collection Module Generator", () => {
	it("should generate config module", () => {
		const collections = {
			blog: { type: "content" as const, schema: z.object({}) },
			authors: { type: "data" as const, schema: z.object({}) },
		};

		const code = generateConfigModule(collections);

		expect(code).toContain("virtual:content/config");
		expect(code).toContain('"blog"');
		expect(code).toContain('"authors"');
		expect(code).toContain("export const collections");
	});

	it("should generate content collection module", () => {
		const code = generateCollectionModule({
			name: "blog",
			type: "content",
			entries: [
				{
					id: "first-post",
					slug: "first-post",
					collection: "blog",
					body: "# Hello World",
					data: { title: "First Post" },
					render: async () => ({ html: "", headings: [] }),
				},
			],
		});

		expect(code).toContain("virtual:content/blog");
		expect(code).toContain("export function getCollection");
		expect(code).toContain("export function getEntry");
		expect(code).toContain("first-post");
		expect(code).toContain("First Post");
		expect(code).toContain("render:");
	});

	it("should generate data collection module", () => {
		const code = generateCollectionModule({
			name: "authors",
			type: "data",
			entries: [
				{
					id: "john-doe",
					slug: "john-doe",
					collection: "authors",
					data: { name: "John Doe", email: "john@example.com" },
				},
			],
		});

		expect(code).toContain("virtual:content/authors");
		expect(code).toContain("john-doe");
		expect(code).toContain("John Doe");
		expect(code).not.toContain("render:");
	});

	it("should generate empty collection module", () => {
		const code = generateEmptyCollectionModule("empty-collection");

		expect(code).toContain("virtual:content/empty-collection");
		expect(code).toContain("const entries = []");
		expect(code).toContain("return undefined");
		expect(code).toContain("return false");
	});

	it("should generate unknown collection error module", () => {
		const code = generateUnknownCollectionModule("unknown");

		expect(code).toContain('Collection "unknown" is not defined');
		expect(code).toContain("throw new Error");
	});
});

describe("Types Generator", () => {
	describe("zodToTsType", () => {
		it("should convert primitive types", () => {
			expect(zodToTsType(z.string())).toBe("string");
			expect(zodToTsType(z.number())).toBe("number");
			expect(zodToTsType(z.boolean())).toBe("boolean");
			expect(zodToTsType(z.date())).toBe("Date");
			expect(zodToTsType(z.null())).toBe("null");
			expect(zodToTsType(z.undefined())).toBe("undefined");
		});

		it("should convert array types", () => {
			expect(zodToTsType(z.array(z.string()))).toBe("Array<string>");
			expect(zodToTsType(z.array(z.number()))).toBe("Array<number>");
		});

		it("should convert object types", () => {
			const schema = z.object({
				name: z.string(),
				age: z.number(),
			});
			const result = zodToTsType(schema);
			expect(result).toContain("name: string");
			expect(result).toContain("age: number");
		});

		it("should handle optional types", () => {
			expect(zodToTsType(z.string().optional())).toBe("string | undefined");
		});

		it("should handle nullable types", () => {
			expect(zodToTsType(z.string().nullable())).toBe("string | null");
		});

		it("should handle default types", () => {
			expect(zodToTsType(z.string().default("hello"))).toBe("string");
			expect(zodToTsType(z.array(z.string()).default([]))).toBe("Array<string>");
		});

		it("should handle union types", () => {
			const union = z.union([z.string(), z.number()]);
			expect(zodToTsType(union)).toBe("string | number");
		});

		it("should handle literal types", () => {
			expect(zodToTsType(z.literal("active"))).toBe('"active"');
			expect(zodToTsType(z.literal(42))).toBe("42");
		});

		it("should handle enum types", () => {
			const enumSchema = z.enum(["draft", "published", "archived"]);
			expect(zodToTsType(enumSchema)).toBe('"draft" | "published" | "archived"');
		});

		it("should handle effects/transforms", () => {
			const schema = z.coerce.date();
			// coerce creates an effects wrapper
			expect(zodToTsType(schema)).toBe("Date");
		});
	});

	describe("generateTypesModule", () => {
		it("should generate types for collections", () => {
			const collections = {
				blog: {
					type: "content" as const,
					schema: z.object({
						title: z.string(),
						date: z.date(),
						draft: z.boolean().default(false),
					}),
				},
			};

			const types = generateTypesModule(collections);

			expect(types).toContain("interface BlogEntry");
			expect(types).toContain("id: string");
			expect(types).toContain("slug: string");
			expect(types).toContain("body: string");
			expect(types).toContain("render()");
			expect(types).toContain("CollectionName");
		});

		it("should generate types for data collections", () => {
			const collections = {
				authors: {
					type: "data" as const,
					schema: z.object({
						name: z.string(),
						email: z.string(),
					}),
				},
			};

			const types = generateTypesModule(collections);

			expect(types).toContain("interface AuthorsEntry");
			expect(types).not.toContain("body: string");
			expect(types).not.toContain("render()");
		});
	});

	describe("generateDeclarationFile", () => {
		it("should generate full declaration file", () => {
			const collections = {
				blog: {
					type: "content" as const,
					schema: z.object({ title: z.string() }),
				},
			};

			const dts = generateDeclarationFile(collections);

			expect(dts).toContain('declare module "virtual:content/config"');
			expect(dts).toContain('declare module "virtual:content/types"');
			expect(dts).toContain('declare module "virtual:content/blog"');
			expect(dts).toContain("export function getCollection");
			expect(dts).toContain("export function getEntry");
		});
	});
});
