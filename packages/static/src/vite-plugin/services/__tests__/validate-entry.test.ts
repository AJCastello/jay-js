/**
 * Tests for validate-entry.ts
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { z } from "zod";
import {
	validateEntry,
	validateCollection,
	validateOrDefault,
	createValidator,
	ContentValidationError,
	isStrictMode,
	shouldLogWarnings,
	isSilentMode,
} from "../validate-entry";
import type { ProcessedCollectionConfig } from "../../../collections/types";

// Spies managed per test
let consoleSpy: {
	log: ReturnType<typeof vi.spyOn>;
	warn: ReturnType<typeof vi.spyOn>;
	error: ReturnType<typeof vi.spyOn>;
};

beforeEach(() => {
	// Create fresh spies for each test
	consoleSpy = {
		log: vi.spyOn(console, "log").mockImplementation(() => {}),
		warn: vi.spyOn(console, "warn").mockImplementation(() => {}),
		error: vi.spyOn(console, "error").mockImplementation(() => {}),
	};
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe("validateEntry", () => {
	const schema = z.object({
		title: z.string(),
		count: z.number(),
	});

	it("should validate valid data successfully", () => {
		const data = { title: "Hello", count: 42 };
		const result = validateEntry(data, schema, "/path/to/file.md", { mode: "silent" });

		expect(result.valid).toBe(true);
		expect(result.data).toEqual({ title: "Hello", count: 42 });
		expect(result.rawData).toBe(data);
		expect(result.error).toBeUndefined();
	});

	it("should return error for invalid data", () => {
		const data = { title: "Hello", count: "not a number" };
		const result = validateEntry(data, schema, "/path/to/file.md", { mode: "silent" });

		expect(result.valid).toBe(false);
		expect(result.data).toBeUndefined();
		expect(result.error).toBeDefined();
		expect(result.error?.type).toBe("validation");
		expect(result.zodError).toBeDefined();
	});

	it("should log warning in lenient mode", () => {
		const data = { title: "Hello", count: "invalid" };
		validateEntry(data, schema, "/path/to/file.md", { mode: "lenient" });

		expect(consoleSpy.warn).toHaveBeenCalled();
	});

	it("should not log in silent mode", () => {
		const data = { title: "Hello", count: "invalid" };
		validateEntry(data, schema, "/path/to/file.md", { mode: "silent" });

		expect(consoleSpy.warn).not.toHaveBeenCalled();
		expect(consoleSpy.error).not.toHaveBeenCalled();
	});

	it("should handle missing required fields", () => {
		const data = { title: "Hello" };
		const result = validateEntry(data, schema, "/path/to/file.md", { mode: "silent" });

		expect(result.valid).toBe(false);
		expect(result.error?.message).toContain("count");
	});
});

describe("validateCollection", () => {
	const schema = z.object({
		title: z.string(),
	});

	const config: ProcessedCollectionConfig<{ title: string }> = {
		directory: "content/blog",
		include: "**/*.md",
		type: "content",
		schema,
		validationMode: "lenient",
	};

	it("should validate all entries in a collection", () => {
		const entries = [
			{ filePath: "/a.md", data: { title: "A" } },
			{ filePath: "/b.md", data: { title: "B" } },
		];

		const result = validateCollection(entries, config, "blog", { mode: "silent" });

		expect(result.allValid).toBe(true);
		expect(result.validCount).toBe(2);
		expect(result.invalidCount).toBe(0);
		expect(result.errors).toHaveLength(0);
	});

	it("should collect errors for invalid entries", () => {
		const entries = [
			{ filePath: "/valid.md", data: { title: "Valid" } },
			{ filePath: "/invalid.md", data: { title: 123 } },
		];

		const result = validateCollection(entries, config, "blog", { mode: "silent" });

		expect(result.allValid).toBe(false);
		expect(result.validCount).toBe(1);
		expect(result.invalidCount).toBe(1);
		expect(result.errors).toHaveLength(1);
	});

	it("should throw in strict mode", () => {
		const entries = [{ filePath: "/invalid.md", data: { title: 123 } }];

		expect(() => {
			validateCollection(entries, config, "blog", { mode: "strict" });
		}).toThrow(ContentValidationError);
	});
});

describe("validateOrDefault", () => {
	const schema = z.object({
		title: z.string(),
		count: z.number().default(0),
	});

	it("should return validated data for valid input", () => {
		const data = { title: "Test", count: 5 };
		const result = validateOrDefault(data, schema, "/test.md", { mode: "silent" });

		expect(result).toEqual({ title: "Test", count: 5 });
	});

	it("should apply defaults from schema", () => {
		const data = { title: "Test" };
		const result = validateOrDefault(data, schema, "/test.md", { mode: "silent" });

		expect(result).toEqual({ title: "Test", count: 0 });
	});

	it("should return error marker for invalid data", () => {
		const data = { count: 5 }; // missing title
		const result = validateOrDefault(data, schema, "/test.md", { mode: "silent" }) as any;

		expect(result._validationError).toBe(true);
		expect(result._errors).toBeDefined();
		expect(result._errors.length).toBeGreaterThan(0);
	});
});

describe("createValidator", () => {
	it("should create a reusable validator function", () => {
		const schema = z.object({ name: z.string() });
		const validator = createValidator(schema, { mode: "silent" });

		const validResult = validator({ name: "John" }, "/test.md");
		expect(validResult.valid).toBe(true);

		const invalidResult = validator({ name: 123 }, "/test.md");
		expect(invalidResult.valid).toBe(false);
	});
});

describe("ContentValidationError", () => {
	it("should store collection name and errors", () => {
		const errors = [
			{ filePath: "/a.md", message: "Error 1", type: "validation" as const },
		];
		const error = new ContentValidationError("Test error", "blog", errors);

		expect(error.name).toBe("ContentValidationError");
		expect(error.collectionName).toBe("blog");
		expect(error.errors).toEqual(errors);
		expect(error.message).toBe("Test error");
	});
});

describe("Mode helper functions", () => {
	it("isStrictMode should return true only for strict", () => {
		expect(isStrictMode("strict")).toBe(true);
		expect(isStrictMode("lenient")).toBe(false);
		expect(isStrictMode("silent")).toBe(false);
	});

	it("shouldLogWarnings should return true only for lenient", () => {
		expect(shouldLogWarnings("strict")).toBe(false);
		expect(shouldLogWarnings("lenient")).toBe(true);
		expect(shouldLogWarnings("silent")).toBe(false);
	});

	it("isSilentMode should return true only for silent", () => {
		expect(isSilentMode("strict")).toBe(false);
		expect(isSilentMode("lenient")).toBe(false);
		expect(isSilentMode("silent")).toBe(true);
	});
});
