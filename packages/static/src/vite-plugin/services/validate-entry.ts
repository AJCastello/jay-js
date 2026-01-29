/**
 * Entry Validation Service
 *
 * Provides robust validation for collection entries with
 * configurable strict/lenient modes and detailed error reporting.
 */

import type { z } from "zod";
import type { CollectionEntry, ProcessedCollectionConfig } from "../../collections/types.js";
import type { ScanError, FileInfo } from "./collection-scanner.js";
import {
	formatZodError,
	formatScanError,
	formatErrorSummary,
	createSuccessMessage,
	createWarningMessage,
} from "../utils/format-error.js";

/**
 * Validation mode options
 */
export type ValidationMode = "strict" | "lenient" | "silent";

/**
 * Validation options for entry processing
 */
export interface EntryValidationOptions {
	/**
	 * Validation mode:
	 * - 'strict': Throw error on validation failure
	 * - 'lenient': Log warning and continue with partial data
	 * - 'silent': Continue without logging
	 *
	 * @default 'lenient'
	 */
	mode?: ValidationMode;

	/**
	 * Whether to show the expected schema in error messages
	 * @default true
	 */
	showSchema?: boolean;

	/**
	 * Maximum number of errors to display before summarizing
	 * @default 10
	 */
	maxDisplayedErrors?: number;

	/**
	 * Whether to collect all errors before failing (strict mode only)
	 * @default true
	 */
	collectAllErrors?: boolean;
}

/**
 * Result of validating a single entry
 */
export interface EntryValidationResult<T> {
	/** Whether validation passed */
	valid: boolean;
	/** Validated data (if successful) */
	data?: T;
	/** Original raw data */
	rawData: Record<string, unknown>;
	/** Validation error (if failed) */
	error?: ScanError;
	/** Zod error details (if validation failed) */
	zodError?: z.ZodError;
}

/**
 * Result of validating a collection
 */
export interface CollectionValidationResult {
	/** Collection name */
	collectionName: string;
	/** Total entries processed */
	totalEntries: number;
	/** Valid entries count */
	validCount: number;
	/** Invalid entries count */
	invalidCount: number;
	/** All validation errors */
	errors: ScanError[];
	/** Whether all entries are valid */
	allValid: boolean;
}

/**
 * Custom error class for content validation failures
 */
export class ContentValidationError extends Error {
	public readonly errors: ScanError[];
	public readonly collectionName: string;

	constructor(message: string, collectionName: string, errors: ScanError[]) {
		super(message);
		this.name = "ContentValidationError";
		this.collectionName = collectionName;
		this.errors = errors;
	}
}

/**
 * Validate entry data against a Zod schema.
 *
 * @param data - Raw frontmatter data
 * @param schema - Zod schema for validation
 * @param filePath - File path for error context
 * @param options - Validation options
 * @returns Validation result
 */
export function validateEntry<T>(
	data: Record<string, unknown>,
	schema: z.ZodType<T>,
	filePath: string,
	options: EntryValidationOptions = {},
): EntryValidationResult<T> {
	const { mode = "lenient", showSchema = true } = options;

	const result = schema.safeParse(data);

	if (result.success) {
		return {
			valid: true,
			data: result.data,
			rawData: data,
		};
	}

	// Validation failed
	const error: ScanError = {
		filePath,
		message: formatValidationIssues(result.error),
		type: "validation",
	};

	// Handle based on mode
	switch (mode) {
		case "strict":
			// Will be thrown by caller
			break;

		case "lenient":
			// Log warning with formatted error
			console.warn(formatZodError(result.error, filePath, showSchema ? schema : undefined));
			break;

		case "silent":
			// No logging
			break;
	}

	return {
		valid: false,
		rawData: data,
		error,
		zodError: result.error,
	};
}

/**
 * Format Zod validation issues into a concise message
 */
function formatValidationIssues(error: z.ZodError): string {
	return error.issues
		.map((issue) => {
			const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
			return `${path}: ${issue.message}`;
		})
		.join("; ");
}

/**
 * Validate all entries in a collection and collect errors.
 *
 * @param entries - Array of entries to validate
 * @param config - Collection configuration with schema
 * @param collectionName - Name of the collection
 * @param options - Validation options
 * @returns Validation result with errors
 */
export function validateCollection<T>(
	entries: Array<{ filePath: string; data: Record<string, unknown> }>,
	config: ProcessedCollectionConfig<T>,
	collectionName: string,
	options: EntryValidationOptions = {},
): CollectionValidationResult {
	const {
		mode = "lenient",
		maxDisplayedErrors = 10,
		collectAllErrors = true,
	} = options;

	const errors: ScanError[] = [];
	let validCount = 0;

	for (const entry of entries) {
		const result = validateEntry(
			entry.data,
			config.schema,
			entry.filePath,
			{ ...options, mode: collectAllErrors ? "silent" : mode },
		);

		if (result.valid) {
			validCount++;
		} else if (result.error) {
			errors.push(result.error);
		}
	}

	// Report errors based on mode
	if (errors.length > 0) {
		switch (mode) {
			case "strict":
				// Log all errors then throw
				logValidationErrors(errors, collectionName, maxDisplayedErrors, config.schema);
				throw new ContentValidationError(
					`Validation failed for collection "${collectionName}": ${errors.length} error(s)`,
					collectionName,
					errors,
				);

			case "lenient":
				// Log errors as warnings
				logValidationErrors(errors, collectionName, maxDisplayedErrors, config.schema);
				break;

			case "silent":
				// No logging
				break;
		}
	} else if (mode !== "silent") {
		// Success message
		console.log(createSuccessMessage(collectionName, validCount));
	}

	return {
		collectionName,
		totalEntries: entries.length,
		validCount,
		invalidCount: errors.length,
		errors,
		allValid: errors.length === 0,
	};
}

/**
 * Log validation errors with appropriate formatting
 */
function logValidationErrors(
	errors: ScanError[],
	collectionName: string,
	maxDisplayed: number,
	schema?: z.ZodType,
): void {
	// Show summary
	console.error(formatErrorSummary(errors));

	// Show individual errors up to max
	const toDisplay = errors.slice(0, maxDisplayed);

	for (const error of toDisplay) {
		console.error(formatScanError(error));
	}

	// Show remaining count
	if (errors.length > maxDisplayed) {
		const remaining = errors.length - maxDisplayed;
		console.warn(createWarningMessage(
			`... and ${remaining} more error(s) in collection "${collectionName}"`,
		));
	}
}

/**
 * Create a validator function for a specific schema.
 *
 * @param schema - Zod schema
 * @param options - Default validation options
 * @returns Validator function
 */
export function createValidator<T>(
	schema: z.ZodType<T>,
	options: EntryValidationOptions = {},
): (data: Record<string, unknown>, filePath: string) => EntryValidationResult<T> {
	return (data: Record<string, unknown>, filePath: string) =>
		validateEntry(data, schema, filePath, options);
}

/**
 * Validate and transform entry data, returning validated data or fallback.
 *
 * @param data - Raw data
 * @param schema - Zod schema
 * @param filePath - File path
 * @param options - Validation options
 * @returns Validated data or flattened error object
 */
export function validateOrDefault<T>(
	data: Record<string, unknown>,
	schema: z.ZodType<T>,
	filePath: string,
	options: EntryValidationOptions = {},
): T | (Record<string, unknown> & { _validationError: true; _errors: string[] }) {
	const result = validateEntry(data, schema, filePath, options);

	if (result.valid && result.data !== undefined) {
		return result.data;
	}

	// Return raw data with error marker
	return {
		...data,
		_validationError: true,
		_errors: result.zodError?.issues.map((i) => `${i.path.join(".")}: ${i.message}`) || [],
	} as T | (Record<string, unknown> & { _validationError: true; _errors: string[] });
}

/**
 * Check if validation mode should throw errors
 */
export function isStrictMode(mode: ValidationMode): boolean {
	return mode === "strict";
}

/**
 * Check if validation mode should log warnings
 */
export function shouldLogWarnings(mode: ValidationMode): boolean {
	return mode === "lenient";
}

/**
 * Check if validation mode should be silent
 */
export function isSilentMode(mode: ValidationMode): boolean {
	return mode === "silent";
}
