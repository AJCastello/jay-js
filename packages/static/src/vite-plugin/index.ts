// Legacy plugin (backward compatible)
export * from "./modules/jay-js-vite-static.js";

// New Content Collections plugin
export {
	contentCollectionsPlugin,
	type ContentCollectionsPluginOptions,
} from "./modules/content-collections-plugin.js";

// Content Config Plugin (auto-loads content.config.ts)
export {
	contentConfigPlugin,
	type ContentConfigPluginOptions,
} from "./modules/content-config-plugin.js";

// Virtual Collections plugin (virtual:collections/*)
export {
	virtualCollectionsPlugin,
	virtualCollections,
	VIRTUAL_COLLECTIONS_PREFIX,
	RESOLVED_COLLECTIONS_PREFIX,
	isVirtualCollectionsModule,
	isResolvedCollectionsModule,
	extractCollectionNameFromId,
	generateCollectionModuleCode,
	generateTypesDeclaration,
} from "./modules/virtual-collections.js";

// Collections Store (in-memory store for processed collections)
export {
	collectionsStore,
	CollectionsStore,
	type StoredCollection,
} from "./services/collections-store.js";

// Content Config Loader (for loading content.config.ts)
export {
	loadContentConfig,
	findContentConfig,
	isContentConfigFile,
	getDefaultConfigPath,
	ContentConfigError,
	type ContentConfigResult,
	type LoadContentConfigOptions,
} from "./services/load-content-config.js";

// Config Validation
export {
	validateCollectionsConfig,
	formatValidationErrors,
	assertValidConfig,
	type ValidationResult,
	type ConfigValidationError,
	type ValidateConfigOptions,
} from "./services/validate-config.js";

// Entry Validation Service
export {
	validateEntry,
	validateCollection,
	validateOrDefault,
	createValidator,
	ContentValidationError,
	isStrictMode,
	shouldLogWarnings,
	isSilentMode,
	type ValidationMode,
	type EntryValidationOptions,
	type EntryValidationResult,
	type CollectionValidationResult,
} from "./services/validate-entry.js";

// Error Formatting Utilities
export {
	formatZodError,
	formatScanError,
	formatErrorSummary,
	createValidationMessage,
	createSuccessMessage,
	createWarningMessage,
} from "./utils/format-error.js";

// TypeScript Type Generation
export {
	writeGeneratedTypes,
	generateTypesContent,
	generateVirtualModulesContent,
	generateTypesSummary,
	getTsconfigRecommendation,
	type GenerateTypesOptions,
} from "./services/generate-types.js";

// Zod to TypeScript Converter
export {
	zodToTs,
	zodToTsFormatted,
	canSerializeSchema,
} from "./services/zod-to-ts.js";

// HMR Service for Content Collections
export {
	hmrService,
	createHMRService,
	HMRService,
	HMR_EVENTS,
	type HMRChangeType,
	type HMRUpdatePayload,
	type HMRStats,
} from "./services/hmr-service.js";

// Plugin types
export * from "./types/index.js";

// Virtual modules system (legacy virtual:content/*)
export * from "./virtual-modules/index.js";
