/**
 * Virtual Modules System
 *
 * Exports for the Content Collections virtual modules system.
 * This system provides type-safe virtual module resolution for:
 * - virtual:content/config
 * - virtual:content/types
 * - virtual:content/<collection-name>
 */

// Constants
export {
	VIRTUAL_PREFIX,
	VIRTUAL_CONFIG_ID,
	VIRTUAL_TYPES_ID,
	RESOLVED_PREFIX,
	COLLECTION_MODULE_PATTERN,
	getResolvedId,
	isVirtualContentModule,
	isResolvedVirtualModule,
	getOriginalId,
	extractCollectionName,
	buildCollectionModuleId,
} from "./constants.js";

// Resolver
export {
	VirtualModuleResolver,
	virtualModuleResolver,
	type ResolveResult,
} from "./virtual-module-resolver.js";

// Code Generation
export {
	generateConfigModule,
	generateCollectionModule,
	generateEmptyCollectionModule,
	generateUnknownCollectionModule,
	type CollectionData,
} from "./collection-module-generator.js";

// Types Generation
export {
	generateTypesModule,
	generateDeclarationFile,
	generateCollectionTypes,
	zodToTsType,
	type SchemaInfo,
} from "./types-generator.js";
