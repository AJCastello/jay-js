/**
 * Error Formatting Utilities
 *
 * Provides rich, colorized error messages for content validation errors.
 * Designed to give developers clear, actionable feedback.
 */

import type { z } from "zod";
import type { ScanError } from "../services/collection-scanner.js";

/**
 * ANSI color codes for terminal output
 */
const colors = {
	reset: "\x1b[0m",
	bold: "\x1b[1m",
	dim: "\x1b[2m",

	// Colors
	red: "\x1b[31m",
	green: "\x1b[32m",
	yellow: "\x1b[33m",
	blue: "\x1b[34m",
	magenta: "\x1b[35m",
	cyan: "\x1b[36m",
	white: "\x1b[37m",

	// Backgrounds
	bgRed: "\x1b[41m",
	bgYellow: "\x1b[43m",
};

/**
 * Check if colors should be disabled (e.g., in CI/non-TTY)
 */
function shouldUseColors(): boolean {
	// Disable colors if explicitly requested
	if (process.env.NO_COLOR !== undefined) {
		return false;
	}
	// Disable in non-TTY environments unless FORCE_COLOR is set
	if (!process.stdout.isTTY && process.env.FORCE_COLOR === undefined) {
		return false;
	}
	return true;
}

/**
 * Apply color to text if colors are enabled
 */
function colorize(text: string, ...codes: string[]): string {
	if (!shouldUseColors()) {
		return text;
	}
	return `${codes.join("")}${text}${colors.reset}`;
}

/**
 * Format a Zod error into a readable message with file context
 */
export function formatZodError(
	error: z.ZodError,
	filePath: string,
	showSchema?: z.ZodType,
): string {
	const lines: string[] = [];

	// Header with error icon
	lines.push("");
	lines.push(
		colorize("❌ Validation Error", colors.red, colors.bold),
	);
	lines.push(
		colorize(`   in ${filePath}`, colors.dim),
	);
	lines.push("");

	// Format each issue
	for (const issue of error.issues) {
		const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
		const fieldLabel = colorize(`Field "${path}"`, colors.yellow, colors.bold);

		// Different formatting based on error code
		switch (issue.code) {
			case "invalid_type":
				lines.push(
					`   ${fieldLabel}: expected ${colorize(issue.expected, colors.cyan)}, received ${colorize(issue.received, colors.red)}`,
				);
				break;

			case "too_small":
				if (issue.type === "string" && issue.minimum === 1) {
					lines.push(`   ${fieldLabel}: is required (cannot be empty)`);
				} else {
					lines.push(`   ${fieldLabel}: ${issue.message}`);
				}
				break;

			case "too_big":
				lines.push(`   ${fieldLabel}: ${issue.message}`);
				break;

			case "invalid_enum_value":
				const options = (issue.options as string[]).join(", ");
				lines.push(
					`   ${fieldLabel}: must be one of [${colorize(options, colors.cyan)}], received "${issue.received}"`,
				);
				break;

			case "unrecognized_keys":
				const keys = (issue.keys as string[]).join(", ");
				lines.push(
					`   ${colorize("Warning", colors.yellow)}: Unrecognized keys: ${keys}`,
				);
				break;

			case "custom":
				lines.push(`   ${fieldLabel}: ${issue.message}`);
				break;

			default:
				lines.push(`   ${fieldLabel}: ${issue.message}`);
		}
	}

	// Show expected schema if provided
	if (showSchema) {
		lines.push("");
		lines.push(colorize("   Expected schema:", colors.dim));
		const schemaStr = formatSchemaPreview(showSchema);
		for (const line of schemaStr.split("\n")) {
			lines.push(`   ${colorize(line, colors.dim)}`);
		}
	}

	lines.push("");

	return lines.join("\n");
}

/**
 * Format a scan error into a readable message
 */
export function formatScanError(error: ScanError): string {
	const lines: string[] = [];

	const typeIcon = {
		parse: "📄",
		validation: "🔍",
		read: "📂",
		unknown: "❓",
	};

	const icon = typeIcon[error.type] || "❓";

	lines.push("");
	lines.push(
		`${icon} ${colorize(`${error.type.toUpperCase()} Error`, colors.red, colors.bold)}`,
	);
	lines.push(
		colorize(`   in ${error.filePath}`, colors.dim),
	);
	lines.push("");
	lines.push(`   ${error.message}`);

	if (error.cause) {
		lines.push("");
		lines.push(colorize("   Cause:", colors.dim));
		lines.push(`   ${error.cause.message}`);
	}

	lines.push("");

	return lines.join("\n");
}

/**
 * Format multiple errors into a summary
 */
export function formatErrorSummary(errors: ScanError[]): string {
	const lines: string[] = [];

	const validationErrors = errors.filter((e) => e.type === "validation");
	const parseErrors = errors.filter((e) => e.type === "parse");
	const readErrors = errors.filter((e) => e.type === "read");
	const otherErrors = errors.filter((e) => e.type === "unknown");

	lines.push("");
	lines.push(
		colorize("━".repeat(60), colors.red),
	);
	lines.push(
		colorize(" Content Collection Errors", colors.red, colors.bold),
	);
	lines.push(
		colorize("━".repeat(60), colors.red),
	);
	lines.push("");

	if (validationErrors.length > 0) {
		lines.push(
			`   ${colorize("🔍 Validation errors:", colors.yellow)} ${validationErrors.length}`,
		);
	}
	if (parseErrors.length > 0) {
		lines.push(
			`   ${colorize("📄 Parse errors:", colors.yellow)} ${parseErrors.length}`,
		);
	}
	if (readErrors.length > 0) {
		lines.push(
			`   ${colorize("📂 Read errors:", colors.yellow)} ${readErrors.length}`,
		);
	}
	if (otherErrors.length > 0) {
		lines.push(
			`   ${colorize("❓ Other errors:", colors.yellow)} ${otherErrors.length}`,
		);
	}

	lines.push("");
	lines.push(
		`   ${colorize("Total:", colors.bold)} ${errors.length} error(s)`,
	);
	lines.push("");

	return lines.join("\n");
}

/**
 * Format a schema into a preview string (simplified)
 */
function formatSchemaPreview(schema: z.ZodType): string {
	try {
		// Try to get shape from object schema
		const shape = (schema as any)?._def?.shape?.();

		if (shape && typeof shape === "object") {
			const fields: string[] = [];

			for (const [key, value] of Object.entries(shape)) {
				const fieldType = getZodTypeName(value as z.ZodType);
				fields.push(`  ${key}: ${fieldType}`);
			}

			return `{\n${fields.join(",\n")}\n}`;
		}

		// Fallback for non-object schemas
		return getZodTypeName(schema);
	} catch {
		return "(schema)";
	}
}

/**
 * Get a human-readable name for a Zod type
 */
function getZodTypeName(schema: z.ZodType): string {
	const def = (schema as any)?._def;

	if (!def) {
		return "unknown";
	}

	const typeName = def.typeName;

	switch (typeName) {
		case "ZodString":
			return "string";
		case "ZodNumber":
			return "number";
		case "ZodBoolean":
			return "boolean";
		case "ZodDate":
			return "Date";
		case "ZodArray":
			const elementType = getZodTypeName(def.type);
			return `${elementType}[]`;
		case "ZodOptional":
			return `${getZodTypeName(def.innerType)}?`;
		case "ZodDefault":
			const innerType = getZodTypeName(def.innerType);
			try {
				const defaultVal = JSON.stringify(def.defaultValue());
				return `${innerType} = ${defaultVal}`;
			} catch {
				return `${innerType} (with default)`;
			}
		case "ZodNullable":
			return `${getZodTypeName(def.innerType)} | null`;
		case "ZodUnion":
			const unionTypes = def.options.map(getZodTypeName).join(" | ");
			return unionTypes;
		case "ZodEnum":
			return def.values.map((v: string) => `"${v}"`).join(" | ");
		case "ZodLiteral":
			return JSON.stringify(def.value);
		case "ZodObject":
			return "object";
		case "ZodAny":
			return "any";
		case "ZodUnknown":
			return "unknown";
		case "ZodEffects":
			return getZodTypeName(def.schema);
		default:
			return typeName?.replace("Zod", "").toLowerCase() || "unknown";
	}
}

/**
 * Create a formatted validation error message for display
 */
export function createValidationMessage(
	filePath: string,
	issues: { field: string; message: string; expected?: string; received?: string }[],
): string {
	const lines: string[] = [];

	lines.push("");
	lines.push(colorize("❌ Validation Error", colors.red, colors.bold));
	lines.push(colorize(`   File: ${filePath}`, colors.dim));
	lines.push("");

	for (const issue of issues) {
		const fieldLabel = colorize(`"${issue.field}"`, colors.yellow, colors.bold);

		if (issue.expected && issue.received) {
			lines.push(
				`   • Field ${fieldLabel}: expected ${colorize(issue.expected, colors.cyan)}, received ${colorize(issue.received, colors.red)}`,
			);
		} else {
			lines.push(`   • Field ${fieldLabel}: ${issue.message}`);
		}
	}

	lines.push("");

	return lines.join("\n");
}

/**
 * Create a success message for validation
 */
export function createSuccessMessage(
	collectionName: string,
	entryCount: number,
): string {
	return colorize(
		`✅ Collection "${collectionName}": ${entryCount} entries validated successfully`,
		colors.green,
	);
}

/**
 * Create a warning message
 */
export function createWarningMessage(message: string): string {
	return colorize(`⚠️  ${message}`, colors.yellow);
}
