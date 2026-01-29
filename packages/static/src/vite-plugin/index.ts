// Legacy plugin (backward compatible)
export * from "./modules/jay-js-vite-static.js";

// New Content Collections plugin
export {
	contentCollectionsPlugin,
	type ContentCollectionsPluginOptions,
} from "./modules/content-collections-plugin.js";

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

// Plugin types
export * from "./types/index.js";

// Virtual modules system (legacy virtual:content/*)
export * from "./virtual-modules/index.js";
