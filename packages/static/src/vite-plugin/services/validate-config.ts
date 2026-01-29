/**
 * Config Validation
 *
 * Validates content.config.ts configuration ensuring all collections
 * have valid directory paths and Zod schemas.
 */

import { existsSync } from "node:fs";
import { resolve, isAbsolute } from "node:path";
import type { ProcessedCollectionConfig } from "../../collections/types.js";

/**
 * Validation error for a single collection configuration field
 */
export interface ConfigValidationError {
	/** Collection name */
	collection: string;
	/** Field that failed validation */
	field: string;
	/** Error message */
	message: string;
	/** Severity level */
	severity: "error" | "warning";
}

/**
 * Result of validating all collections
 */
export interface ValidationResult {
	/** Whether all collections passed validation */
	valid: boolean;
	/** List of validation errors */
	errors: ConfigValidationError[];
	/** List of validation warnings */
	warnings: ConfigValidationError[];
	/** Summary message */
	summary: string;
}

/**
 * Options for validation
 */
export interface ValidateConfigOptions {
	/** Project root directory */
	root: string;
	/** Check if directories exist on disk */
	checkDirectories?: boolean;
	/** Strict mode - treat warnings as errors */
	strict?: boolean;
}

/**
 * Check if a value is a valid Zod-like schema.
 *
 * A valid schema must have either:
 * - A `parse` method (throws on invalid data)
 * - A `safeParse` method (returns result object)
 */
function isValidSchema(value: unknown): boolean {
	if (!value || typeof value !== "object") {
		return false;
	}

	const schema = value as Record<string, unknown>;

	return (
		typeof schema.parse === "function" ||
		typeof schema.safeParse === "function"
	);
}

/**
 * Validate a single collection configuration.
 *
 * @param name - Collection name
 * @param config - Collection configuration
 * @param options - Validation options
 * @returns Array of validation errors/warnings
 */
function validateCollection(
	name: string,
	config: unknown,
	options: ValidateConfigOptions,
): ConfigValidationError[] {
	const errors: ConfigValidationError[] = [];
	const { root, checkDirectories = true } = options;

	// Check if config is an object
	if (!config || typeof config !== "object") {
		errors.push({
			collection: name,
			field: "config",
			message: `Collection '${name}' must be an object created by defineCollection()`,
			severity: "error",
		});
		return errors;
	}

	const cfg = config as Record<string, unknown>;

	// Validate directory field
	if (!cfg.directory) {
		errors.push({
			collection: name,
			field: "directory",
			message: `Collection '${name}' is missing required 'directory' field`,
			severity: "error",
		});
	} else if (typeof cfg.directory !== "string") {
		errors.push({
			collection: name,
			field: "directory",
			message: `Collection '${name}' directory must be a string, got ${typeof cfg.directory}`,
			severity: "error",
		});
	} else {
		const directory = cfg.directory as string;

		// Check for empty string
		if (directory.trim() === "") {
			errors.push({
				collection: name,
				field: "directory",
				message: `Collection '${name}' directory cannot be empty`,
				severity: "error",
			});
		}

		// Check for absolute paths (should be relative)
		if (isAbsolute(directory)) {
			errors.push({
				collection: name,
				field: "directory",
				message: `Collection '${name}' directory should be a relative path, got absolute: ${directory}`,
				severity: "warning",
			});
		}

		// Check if directory exists
		if (checkDirectories) {
			const absolutePath = isAbsolute(directory)
				? directory
				: resolve(root, directory);

			if (!existsSync(absolutePath)) {
				errors.push({
					collection: name,
					field: "directory",
					message: `Collection '${name}' directory does not exist: ${directory}`,
					severity: "warning",
				});
			}
		}
	}

	// Validate schema field
	if (!cfg.schema) {
		errors.push({
			collection: name,
			field: "schema",
			message: `Collection '${name}' is missing required 'schema' field`,
			severity: "error",
		});
	} else if (!isValidSchema(cfg.schema)) {
		errors.push({
			collection: name,
			field: "schema",
			message: `Collection '${name}' schema must be a Zod schema with parse() or safeParse() method`,
			severity: "error",
		});
	}

	// Validate include pattern (optional)
	if (cfg.include !== undefined && typeof cfg.include !== "string") {
		errors.push({
			collection: name,
			field: "include",
			message: `Collection '${name}' include must be a string glob pattern`,
			severity: "error",
		});
	}

	// Validate type field (if present)
	if (cfg.type !== undefined) {
		if (cfg.type !== "content" && cfg.type !== "data") {
			errors.push({
				collection: name,
				field: "type",
				message: `Collection '${name}' type must be 'content' or 'data', got '${cfg.type}'`,
				severity: "error",
			});
		}
	}

	return errors;
}

/**
 * Format validation errors for console output.
 *
 * @param result - Validation result
 * @returns Formatted error message
 */
export function formatValidationErrors(result: ValidationResult): string {
	if (result.valid && result.warnings.length === 0) {
		return "";
	}

	const lines: string[] = [];

	if (result.errors.length > 0) {
		lines.push("❌ Content Config Validation Errors:");
		lines.push("");

		for (const error of result.errors) {
			lines.push(`  [${error.collection}] ${error.field}: ${error.message}`);
		}
	}

	if (result.warnings.length > 0) {
		if (lines.length > 0) {
			lines.push("");
		}
		lines.push("⚠️  Content Config Validation Warnings:");
		lines.push("");

		for (const warning of result.warnings) {
			lines.push(`  [${warning.collection}] ${warning.field}: ${warning.message}`);
		}
	}

	return lines.join("\n");
}

/**
 * Validate all collections in the config.
 *
 * Checks that each collection has:
 * - A valid `directory` field (non-empty string)
 * - A valid `schema` field (Zod schema with parse/safeParse)
 * - Optional: Directory exists on disk
 *
 * @param collections - Map of collection configurations
 * @param options - Validation options
 * @returns Validation result
 *
 * @example
 * ```ts
 * const result = validateCollectionsConfig(collections, {
 *   root: process.cwd(),
 *   checkDirectories: true,
 * });
 *
 * if (!result.valid) {
 *   console.error(formatValidationErrors(result));
 *   process.exit(1);
 * }
 * ```
 */
export function validateCollectionsConfig(
	collections: Record<string, unknown>,
	options: ValidateConfigOptions,
): ValidationResult {
	const allErrors: ConfigValidationError[] = [];

	// Check if collections is empty
	const collectionNames = Object.keys(collections);

	if (collectionNames.length === 0) {
		return {
			valid: true,
			errors: [],
			warnings: [
				{
					collection: "(config)",
					field: "collections",
					message:
						"No collections defined in content.config.ts. Add at least one collection.",
					severity: "warning",
				},
			],
			summary: "No collections defined",
		};
	}

	// Validate each collection
	for (const [name, config] of Object.entries(collections)) {
		const errors = validateCollection(name, config, options);
		allErrors.push(...errors);
	}

	// Separate errors and warnings
	const errors = allErrors.filter((e) => e.severity === "error");
	const warnings = allErrors.filter((e) => e.severity === "warning");

	// In strict mode, treat warnings as errors
	const effectiveErrors = options.strict
		? [...errors, ...warnings]
		: errors;

	const valid = effectiveErrors.length === 0;

	// Generate summary
	let summary: string;
	if (valid && warnings.length === 0) {
		summary = `✓ Validated ${collectionNames.length} collection(s) successfully`;
	} else if (valid) {
		summary = `✓ Validated ${collectionNames.length} collection(s) with ${warnings.length} warning(s)`;
	} else {
		summary = `✗ Validation failed: ${errors.length} error(s), ${warnings.length} warning(s)`;
	}

	return {
		valid,
		errors,
		warnings,
		summary,
	};
}

/**
 * Assert that collections config is valid.
 * Throws an error if validation fails.
 *
 * @param collections - Map of collection configurations
 * @param options - Validation options
 * @throws Error if validation fails
 */
export function assertValidConfig(
	collections: Record<string, unknown>,
	options: ValidateConfigOptions,
): asserts collections is Record<string, ProcessedCollectionConfig> {
	const result = validateCollectionsConfig(collections, options);

	if (!result.valid) {
		const message = formatValidationErrors(result);
		throw new Error(
			`Content config validation failed:\n\n${message}`,
		);
	}
}
