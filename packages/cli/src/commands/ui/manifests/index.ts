/**
 * Jay.js UI Component Registry
 *
 * Public exports for the component manifest system
 */

// Component Registry
export { componentRegistry } from "./components";
// Types
export type {
	ComponentCategory,
	ComponentDependencies,
	ComponentFiles,
	ComponentManifest,
	ComponentRegistry,
	HandlerDependency,
} from "./types";
export type { ValidationIssue, ValidationResult } from "./validate";
// Validation utilities
export {
	detectCircularDependencies,
	formatValidationReport,
	getManifestStats,
	validateComponent,
	validateDependencies,
	validateRegistry,
} from "./validate";
