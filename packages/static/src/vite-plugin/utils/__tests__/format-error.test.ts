/**
 * Tests for format-error.ts
 */

import { describe, it, expect } from "vitest";
import { z } from "zod";
import {
	formatZodError,
	formatScanError,
	formatErrorSummary,
	createValidationMessage,
	createSuccessMessage,
	createWarningMessage,
} from "../format-error";
import type { ScanError } from "../../services/collection-scanner";

// Disable colors for testing
process.env.NO_COLOR = "1";

describe("formatZodError", () => {
	it("should format invalid_type errors", () => {
		const schema = z.object({
			count: z.number(),
		});

		const result = schema.safeParse({ count: "not a number" });
		if (result.success) throw new Error("Expected validation to fail");

		const formatted = formatZodError(result.error, "/test.md");

		expect(formatted).toContain("Validation Error");
		expect(formatted).toContain("/test.md");
		expect(formatted).toContain("count");
	});

	it("should format missing required field errors", () => {
		const schema = z.object({
			title: z.string(),
			required: z.string(),
		});

		const result = schema.safeParse({ title: "Test" });
		if (result.success) throw new Error("Expected validation to fail");

		const formatted = formatZodError(result.error, "/test.md");

		expect(formatted).toContain("required");
	});

	it("should format enum errors", () => {
		const schema = z.object({
			status: z.enum(["draft", "published", "archived"]),
		});

		const result = schema.safeParse({ status: "invalid" });
		if (result.success) throw new Error("Expected validation to fail");

		const formatted = formatZodError(result.error, "/test.md");

		expect(formatted).toContain("status");
	});

	it("should include schema preview when provided", () => {
		const schema = z.object({
			title: z.string(),
			count: z.number(),
		});

		const result = schema.safeParse({ title: 123 });
		if (result.success) throw new Error("Expected validation to fail");

		const formatted = formatZodError(result.error, "/test.md", schema);

		expect(formatted).toContain("title: string");
		expect(formatted).toContain("count: number");
	});
});

describe("formatScanError", () => {
	it("should format validation errors", () => {
		const error: ScanError = {
			filePath: "/content/blog/post.md",
			message: "Field 'title' is required",
			type: "validation",
		};

		const formatted = formatScanError(error);

		expect(formatted).toContain("VALIDATION");
		expect(formatted).toContain("/content/blog/post.md");
		expect(formatted).toContain("Field 'title' is required");
	});

	it("should format parse errors", () => {
		const error: ScanError = {
			filePath: "/content/data.json",
			message: "Invalid JSON syntax",
			type: "parse",
		};

		const formatted = formatScanError(error);

		expect(formatted).toContain("PARSE");
		expect(formatted).toContain("/content/data.json");
	});

	it("should format read errors", () => {
		const error: ScanError = {
			filePath: "/content/missing.md",
			message: "File not found",
			type: "read",
		};

		const formatted = formatScanError(error);

		expect(formatted).toContain("READ");
	});

	it("should include cause when present", () => {
		const error: ScanError = {
			filePath: "/test.md",
			message: "Validation failed",
			type: "validation",
			cause: new Error("Original error"),
		};

		const formatted = formatScanError(error);

		expect(formatted).toContain("Cause");
		expect(formatted).toContain("Original error");
	});
});

describe("formatErrorSummary", () => {
	it("should summarize multiple errors", () => {
		const errors: ScanError[] = [
			{ filePath: "/a.md", message: "Error 1", type: "validation" },
			{ filePath: "/b.md", message: "Error 2", type: "validation" },
			{ filePath: "/c.md", message: "Error 3", type: "parse" },
		];

		const summary = formatErrorSummary(errors);

		expect(summary).toContain("Content Collection Errors");
		expect(summary).toContain("3 error(s)");
		expect(summary).toContain("2"); // validation count
		expect(summary).toContain("1"); // parse count
	});

	it("should handle empty error array", () => {
		const summary = formatErrorSummary([]);

		expect(summary).toContain("0 error(s)");
	});
});

describe("createValidationMessage", () => {
	it("should create a formatted validation message", () => {
		const message = createValidationMessage("/test.md", [
			{ field: "title", message: "is required" },
			{ field: "count", expected: "number", received: "string", message: "type mismatch" },
		]);

		expect(message).toContain("Validation Error");
		expect(message).toContain("/test.md");
		expect(message).toContain("title");
		expect(message).toContain("count");
	});
});

describe("createSuccessMessage", () => {
	it("should create a success message with collection name and count", () => {
		const message = createSuccessMessage("blog", 10);

		expect(message).toContain("blog");
		expect(message).toContain("10");
		expect(message).toContain("validated successfully");
	});
});

describe("createWarningMessage", () => {
	it("should create a warning message", () => {
		const message = createWarningMessage("This is a warning");

		expect(message).toContain("This is a warning");
	});
});
