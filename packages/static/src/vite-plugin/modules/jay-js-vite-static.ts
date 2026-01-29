import { extname } from "node:path";
import { jayJsViteDefineOptions } from "../options/jay-js-vite-define-options.js";
import { buildCollection } from "../services/build-collection.js";
import type { IJayJsViteOptions } from "../types/index.js";
import { extractUseCollectionData } from "../utils/extract-use-collection-data.js";
import { hmrLogger } from "../utils/hmr-logger.js";
import { hmrManager } from "../utils/hmr-manager.js";
import { parseMarkdown } from "../utils/parse-markdown.js";
import {
	VIRTUAL_COLLECTIONS_PREFIX,
	RESOLVED_COLLECTIONS_PREFIX,
	isVirtualCollectionsModule,
	isResolvedCollectionsModule,
	extractCollectionNameFromId,
	getResolvedCollectionId,
	generateCollectionModuleCode,
} from "./virtual-collections.js";
import { collectionsStore } from "../services/collections-store.js";
import { hmrService } from "../services/hmr-service.js";

export function jayJsViteStatic(options: IJayJsViteOptions) {
	if (options) {
		jayJsViteDefineOptions(options);
	}

	return {
		name: "jay-js-vite",

		/**
		 * Resolve virtual:collections/* module IDs
		 */
		resolveId(id: string) {
			if (isVirtualCollectionsModule(id)) {
				return getResolvedCollectionId(id);
			}
			return null;
		},

		/**
		 * Load virtual:collections/* module content
		 */
		load(id: string) {
			if (isResolvedCollectionsModule(id)) {
				const name = extractCollectionNameFromId(id);
				if (name) {
					return generateCollectionModuleCode(name);
				}
			}
			return null;
		},

		configureServer(server: any) {
			hmrManager.setServer(server);

			// Initialize HMR service if not already initialized
			if (!hmrService.isAvailable()) {
				hmrService.initialize(server, options?.contentPath || process.cwd());
			}

			hmrLogger.success("HMR enabled for Markdown files and collections");
		},
		transform(src: string, id: string) {
			if ([".md", ".mdx"].includes(extname(id))) {
				const parsedMarkdown = parseMarkdown(src);
				const newSrc = `export default ${JSON.stringify(parsedMarkdown, null, 2)};`;

				const collectionName = hmrManager.getCollectionNameFromPath(id);
				if (collectionName) {
					hmrManager.trackFileCollection(id, collectionName);
				}

				return {
					code: newSrc,
					map: null,
				};
			}
			if ([".ts", ".js", ".tsx", ".jsx"].includes(extname(id))) {
				const useCollectionData = extractUseCollectionData(src);
				if (useCollectionData) {
					buildCollection(useCollectionData);
				}
				return {
					code: src,
					map: null,
				};
			}
		},
		handleHotUpdate(ctx: any) {
			const { file, server } = ctx;

			if ([".md", ".mdx"].includes(extname(file))) {
				const collectionName = hmrManager.getCollectionNameFromPath(file);

				if (collectionName) {
					try {
						const useCollectionData = {
							contentPath: options?.contentPath || "",
							dir: collectionName,
							format: "js" as const,
							suffix: "collection",
						};

						buildCollection(useCollectionData);
						hmrLogger.collectionRebuilt(collectionName);

						// Use HMR service to invalidate virtual module
						if (hmrService.isAvailable()) {
							hmrService.invalidateVirtualModule(collectionName);
						} else {
							// Fallback to direct invalidation
							const virtualId = `${VIRTUAL_COLLECTIONS_PREFIX}${collectionName}`;
							const resolvedId = getResolvedCollectionId(virtualId);
							const mod = server.moduleGraph.getModuleById(resolvedId);
							if (mod) {
								server.moduleGraph.invalidateModule(mod);
							}
						}

						return hmrManager.handleMarkdownChange(file);
					} catch (error) {
						hmrLogger.error("Error rebuilding collection on HMR:", error);
					}
				}

				// Check if file is in a registered collection directory (Content Collections API)
				const foundCollection = hmrService.isAvailable()
					? hmrService.findCollectionForFile(file)
					: null;

				if (foundCollection) {
					hmrService.invalidateVirtualModule(foundCollection);
					return [];
				}

				// Fallback: check collectionsStore directly
				for (const name of collectionsStore.getNames()) {
					const config = collectionsStore.getConfig(name);
					if (config && file.includes(config.directory)) {
						const virtualId = `${VIRTUAL_COLLECTIONS_PREFIX}${name}`;
						const resolvedId = getResolvedCollectionId(virtualId);
						const mod = server.moduleGraph.getModuleById(resolvedId);
						if (mod) {
							server.moduleGraph.invalidateModule(mod);
							hmrLogger.info(`Virtual module invalidated: ${virtualId}`);
						}
					}
				}

				return [];
			}

			if (file.includes(".collection.")) {
				hmrLogger.info(`Collection file changed: ${file}`);
				return hmrManager.handleCollectionChange(file);
			}
			return undefined;
		},
		buildStart() {
			hmrManager.clearCache();
			hmrService.cleanup();
		},
	};
}
