/**
 * Zod to TypeScript Type String Generator
 *
 * Converts Zod schemas into TypeScript type string representations
 * for generating .d.ts declaration files.
 *
 * Note: This is a simplified implementation that handles common Zod types.
 * For complex schemas, users can use z.infer<typeof schema> directly.
 */

import type { z } from "zod";

/**
 * Type kind identifiers for Zod schemas
 * These match Zod's internal _def.typeName values
 */
const ZodTypeNames = {
	ZodString: "ZodString",
	ZodNumber: "ZodNumber",
	ZodBoolean: "ZodBoolean",
	ZodDate: "ZodDate",
	ZodBigInt: "ZodBigInt",
	ZodSymbol: "ZodSymbol",
	ZodUndefined: "ZodUndefined",
	ZodNull: "ZodNull",
	ZodVoid: "ZodVoid",
	ZodNever: "ZodNever",
	ZodAny: "ZodAny",
	ZodUnknown: "ZodUnknown",
	ZodArray: "ZodArray",
	ZodObject: "ZodObject",
	ZodUnion: "ZodUnion",
	ZodDiscriminatedUnion: "ZodDiscriminatedUnion",
	ZodIntersection: "ZodIntersection",
	ZodTuple: "ZodTuple",
	ZodRecord: "ZodRecord",
	ZodMap: "ZodMap",
	ZodSet: "ZodSet",
	ZodLiteral: "ZodLiteral",
	ZodEnum: "ZodEnum",
	ZodNativeEnum: "ZodNativeEnum",
	ZodOptional: "ZodOptional",
	ZodNullable: "ZodNullable",
	ZodDefault: "ZodDefault",
	ZodCatch: "ZodCatch",
	ZodEffects: "ZodEffects",
	ZodLazy: "ZodLazy",
	ZodPromise: "ZodPromise",
	ZodBranded: "ZodBranded",
	ZodPipeline: "ZodPipeline",
} as const;

type ZodTypeName = (typeof ZodTypeNames)[keyof typeof ZodTypeNames];

/**
 * Options for converting Zod schema to TypeScript
 */
export interface ZodToTsOptions {
	/** Whether to format the output with indentation */
	format?: boolean;
	/** Indentation string (default: 2 spaces) */
	indent?: string;
	/** Current indentation level */
	indentLevel?: number;
}

/**
 * Get the Zod type name from a schema's internal definition
 */
function getTypeName(schema: z.ZodTypeAny): ZodTypeName | string {
	return (schema._def as { typeName?: string }).typeName ?? "Unknown";
}

/**
 * Check if a schema is optional (has a default or is wrapped in optional)
 */
function isOptionalSchema(schema: z.ZodTypeAny): boolean {
	const typeName = getTypeName(schema);
	return typeName === "ZodOptional" || typeName === "ZodDefault";
}

/**
 * Unwrap modifiers (optional, default, nullable, effects) to get the inner type
 */
function unwrapModifiers(schema: z.ZodTypeAny): z.ZodTypeAny {
	const typeName = getTypeName(schema);
	const def = schema._def as Record<string, unknown>;

	switch (typeName) {
		case "ZodOptional":
		case "ZodNullable":
		case "ZodDefault":
		case "ZodCatch":
			return unwrapModifiers(def.innerType as z.ZodTypeAny);
		case "ZodEffects":
			return unwrapModifiers(def.schema as z.ZodTypeAny);
		case "ZodLazy":
			return unwrapModifiers((def.getter as () => z.ZodTypeAny)());
		case "ZodBranded":
		case "ZodPipeline":
			return unwrapModifiers((def.type ?? def.in) as z.ZodTypeAny);
		default:
			return schema;
	}
}

/**
 * Convert a literal value to its TypeScript representation
 */
function literalToTs(value: unknown): string {
	if (typeof value === "string") {
		return JSON.stringify(value);
	}
	if (typeof value === "number" || typeof value === "boolean") {
		return String(value);
	}
	if (value === null) {
		return "null";
	}
	if (value === undefined) {
		return "undefined";
	}
	if (typeof value === "bigint") {
		return `${value}n`;
	}
	return "unknown";
}

/**
 * Generate indentation string
 */
function getIndent(options: ZodToTsOptions): string {
	if (!options.format) return "";
	const indent = options.indent ?? "  ";
	const level = options.indentLevel ?? 0;
	return indent.repeat(level);
}

/**
 * Convert a Zod schema to TypeScript type string representation.
 *
 * @param schema - The Zod schema to convert
 * @param options - Formatting options
 * @returns TypeScript type string
 *
 * @example
 * ```ts
 * const schema = z.object({
 *   title: z.string(),
 *   count: z.number().optional(),
 * });
 *
 * zodToTs(schema);
 * // Returns: "{ title: string; count?: number }"
 * ```
 */
export function zodToTs(
	schema: z.ZodTypeAny,
	options: ZodToTsOptions = {},
): string {
	const typeName = getTypeName(schema);
	const def = schema._def as Record<string, unknown>;

	switch (typeName) {
		// Primitive types
		case ZodTypeNames.ZodString:
			return "string";

		case ZodTypeNames.ZodNumber:
			return "number";

		case ZodTypeNames.ZodBoolean:
			return "boolean";

		case ZodTypeNames.ZodDate:
			return "Date";

		case ZodTypeNames.ZodBigInt:
			return "bigint";

		case ZodTypeNames.ZodSymbol:
			return "symbol";

		case ZodTypeNames.ZodUndefined:
			return "undefined";

		case ZodTypeNames.ZodNull:
			return "null";

		case ZodTypeNames.ZodVoid:
			return "void";

		case ZodTypeNames.ZodNever:
			return "never";

		case ZodTypeNames.ZodAny:
			return "any";

		case ZodTypeNames.ZodUnknown:
			return "unknown";

		// Literal
		case ZodTypeNames.ZodLiteral:
			return literalToTs(def.value);

		// Enum
		case ZodTypeNames.ZodEnum: {
			const values = def.values as string[];
			return values.map((v) => JSON.stringify(v)).join(" | ");
		}

		// Native Enum
		case ZodTypeNames.ZodNativeEnum: {
			const enumObj = def.values as Record<string, string | number>;
			const values = Object.values(enumObj).filter(
				(v) => typeof v === "string" || typeof v === "number",
			);
			return values.map((v) => literalToTs(v)).join(" | ");
		}

		// Array
		case ZodTypeNames.ZodArray: {
			const elementType = zodToTs(def.type as z.ZodTypeAny, options);
			// Wrap complex types in parentheses
			if (elementType.includes("|") || elementType.includes("&")) {
				return `(${elementType})[]`;
			}
			return `${elementType}[]`;
		}

		// Object
		case ZodTypeNames.ZodObject: {
			const shapeGetter = def.shape as () => Record<string, z.ZodTypeAny>;
			const shape = shapeGetter();
			const entries = Object.entries(shape);

			if (entries.length === 0) {
				return "{}";
			}

			const nextOptions = {
				...options,
				indentLevel: (options.indentLevel ?? 0) + 1,
			};
			const indent = getIndent(nextOptions);
			const closingIndent = getIndent(options);

			const properties = entries.map(([key, value]) => {
				const isOptional = isOptionalSchema(value);
				const unwrapped = unwrapModifiers(value);
				const valueType = zodToTs(unwrapped, nextOptions);
				const optionalMark = isOptional ? "?" : "";

				// Handle nullable
				const isNullable =
					getTypeName(value) === "ZodNullable" ||
					(value._def as Record<string, unknown>).innerType &&
						getTypeName((value._def as Record<string, unknown>).innerType as z.ZodTypeAny) === "ZodNullable";

				const fullType = isNullable ? `${valueType} | null` : valueType;

				if (options.format) {
					return `${indent}${key}${optionalMark}: ${fullType};`;
				}
				return `${key}${optionalMark}: ${fullType}`;
			});

			if (options.format) {
				return `{\n${properties.join("\n")}\n${closingIndent}}`;
			}
			return `{ ${properties.join("; ")} }`;
		}

		// Union
		case ZodTypeNames.ZodUnion:
		case ZodTypeNames.ZodDiscriminatedUnion: {
			const unionOptions = (def.options ?? []) as z.ZodTypeAny[];
			const types = unionOptions.map((t) => zodToTs(t, options));
			return types.join(" | ");
		}

		// Intersection
		case ZodTypeNames.ZodIntersection: {
			const left = zodToTs(def.left as z.ZodTypeAny, options);
			const right = zodToTs(def.right as z.ZodTypeAny, options);
			return `${left} & ${right}`;
		}

		// Tuple
		case ZodTypeNames.ZodTuple: {
			const items = (def.items ?? []) as z.ZodTypeAny[];
			const types = items.map((t) => zodToTs(t, options));
			const rest = def.rest as z.ZodTypeAny | undefined;
			if (rest) {
				types.push(`...${zodToTs(rest, options)}[]`);
			}
			return `[${types.join(", ")}]`;
		}

		// Record
		case ZodTypeNames.ZodRecord: {
			const keyType = def.keyType as z.ZodTypeAny | undefined;
			const valueType = def.valueType as z.ZodTypeAny;

			const keyTs = keyType ? zodToTs(keyType, options) : "string";
			const valueTs = zodToTs(valueType, options);

			return `Record<${keyTs}, ${valueTs}>`;
		}

		// Map
		case ZodTypeNames.ZodMap: {
			const keyType = zodToTs(def.keyType as z.ZodTypeAny, options);
			const valueType = zodToTs(def.valueType as z.ZodTypeAny, options);
			return `Map<${keyType}, ${valueType}>`;
		}

		// Set
		case ZodTypeNames.ZodSet: {
			const valueType = zodToTs(def.valueType as z.ZodTypeAny, options);
			return `Set<${valueType}>`;
		}

		// Promise
		case ZodTypeNames.ZodPromise: {
			const innerType = zodToTs(def.type as z.ZodTypeAny, options);
			return `Promise<${innerType}>`;
		}

		// Modifiers - unwrap and add modifier
		case ZodTypeNames.ZodOptional: {
			const innerType = zodToTs(def.innerType as z.ZodTypeAny, options);
			return `${innerType} | undefined`;
		}

		case ZodTypeNames.ZodNullable: {
			const innerType = zodToTs(def.innerType as z.ZodTypeAny, options);
			return `${innerType} | null`;
		}

		case ZodTypeNames.ZodDefault:
		case ZodTypeNames.ZodCatch: {
			// These unwrap to the inner type
			return zodToTs(def.innerType as z.ZodTypeAny, options);
		}

		// Effects (transform, refine, etc.)
		case ZodTypeNames.ZodEffects: {
			// For transforms, we'd ideally return the output type
			// but we can only reliably get the input type here
			return zodToTs(def.schema as z.ZodTypeAny, options);
		}

		// Lazy (recursive types)
		case ZodTypeNames.ZodLazy: {
			const getter = def.getter as () => z.ZodTypeAny;
			return zodToTs(getter(), options);
		}

		// Branded types - just return the underlying type
		case ZodTypeNames.ZodBranded: {
			return zodToTs(def.type as z.ZodTypeAny, options);
		}

		// Pipeline
		case ZodTypeNames.ZodPipeline: {
			// Output type of pipeline
			return zodToTs(def.out as z.ZodTypeAny, options);
		}

		default:
			// Unknown type - fall back to unknown
			return "unknown";
	}
}

/**
 * Convert a Zod schema to a formatted TypeScript type string.
 *
 * @param schema - The Zod schema to convert
 * @returns Formatted TypeScript type string
 */
export function zodToTsFormatted(schema: z.ZodTypeAny): string {
	return zodToTs(schema, { format: true, indent: "  " });
}

/**
 * Check if a schema can be serialized to a type string.
 * Some complex schemas (with transforms, refinements) may not
 * produce accurate type representations.
 */
export function canSerializeSchema(schema: z.ZodTypeAny): boolean {
	const typeName = getTypeName(schema);

	// Effects with transforms may change the output type
	if (typeName === "ZodEffects") {
		const effect = (schema._def as Record<string, unknown>).effect as
			| { type: string }
			| undefined;
		if (effect?.type === "transform") {
			return false;
		}
	}

	return true;
}
