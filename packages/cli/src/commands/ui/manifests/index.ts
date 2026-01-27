/**
 * Jay.js UI Component Registry
 *
 * Public exports for the component manifest system
 */

// Types
export type {
	ComponentCategory,
	ComponentDependencies,
	ComponentFiles,
	ComponentManifest,
	ComponentRegistry,
	HandlerDependency,
} from "./types";

// Component Registry
export { componentRegistry } from "./components";

// Validation utilities
export {
	detectCircularDependencies,
	formatValidationReport,
	getManifestStats,
	validateComponent,
	validateDependencies,
	validateRegistry,
} from "./validate";

export type { ValidationIssue, ValidationResult } from "./validate";
