// Legacy plugin (backward compatible)
export * from "./modules/jay-js-vite-static.js";

// New Content Collections plugin
export {
	contentCollectionsPlugin,
	type ContentCollectionsPluginOptions,
} from "./modules/content-collections-plugin.js";

// Plugin types
export * from "./types/index.js";

// Virtual modules system
export * from "./virtual-modules/index.js";
