/**
 * Component Manifest Type Definitions
 *
 * Defines the structure for component metadata used by the Jay.js CLI
 * to manage automatic dependency installation and component registry.
 */

/**
 * Component category for organization and discovery
 */
export type ComponentCategory =
	| "layout"
	| "form"
	| "navigation"
	| "feedback"
	| "display"
	| "data"
	| "interactive"
	| "composition";

/**
 * File paths for component source files
 */
export interface ComponentFiles {
	/** Path to the main component file (e.g., "modal/modal.tsx") */
	component: string;
	/** Path to the TypeScript types file (e.g., "modal/modal.types.ts") */
	types: string;
	/** Path to the index export file (e.g., "modal/index.ts") */
	index: string;
	/** Optional array of auxiliary files (e.g., helper components, styles, utilities) */
	auxiliary?: string[];
}

/**
 * Component dependencies (all installed automatically)
 */
export interface ComponentDependencies {
	/** Sub-components required for this component to work */
	components?: string[];
	/** Handler utilities for programmatic control (optional, prompted to user) */
	handlers?: HandlerDependency[];
	/** Shared utilities required by this component (e.g., "cn") */
	utils?: string[];
	/** External npm packages required */
	npm?: string[];
}

/**
 * Handler dependency with metadata
 */
export interface HandlerDependency {
	/** Name of the handler (e.g., "handle-modal") */
	name: string;
	/** Human-readable description of what the handler does */
	description: string;
	/** Whether to prompt user before installing (default: true) */
	prompt?: boolean;
}

/**
 * Component manifest entry
 */
export interface ComponentManifest {
	/** Component name (kebab-case, e.g., "modal", "dropdown-menu") */
	name: string;
	/** Human-readable description of the component */
	description: string;
	/** Component category for organization */
	category: ComponentCategory;
	/** Component type: "primary" (standalone) or "sub" (part of composite) */
	type: "primary" | "sub";
	/** Dependencies that will be installed automatically */
	dependencies: ComponentDependencies;
	/** File paths for the component source */
	files: ComponentFiles;
	/** Semantic version of the component */
	version: string;
	/** Whether this component is deprecated */
	deprecated?: boolean;
	/** Deprecation message (if deprecated) */
	deprecationMessage?: string;
	/** URL to component documentation */
	docs?: string;
	/** URL to component examples */
	examples?: string;
}

/**
 * Registry of all components
 */
export interface ComponentRegistry {
	/** Registry version (follows semver) */
	version: string;
	/** Last update timestamp */
	lastUpdated: string;
	/** Map of component name to manifest */
	components: Record<string, ComponentManifest>;
}
