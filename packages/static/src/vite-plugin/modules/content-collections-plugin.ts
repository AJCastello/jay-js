/**
 * @jay-js/static - Content Collections Vite Plugin
 *
 * Enhanced Vite plugin that adds support for Content Collections
 * with virtual modules and type-safe content access.
 */

import { existsSync } from "node:fs";
import { readFile, readdir, stat, writeFile, mkdir } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import type { Plugin, ViteDevServer, ModuleNode } from "vite";

import { defineCollection, validateEntryData, preprocessFrontmatter } from "../../content-collections/schema/define-collection.js";
import { MarkdownLoader } from "../../content-collections/loaders/markdown-loader.js";
import { JsonLoader } from "../../content-collections/loaders/json-loader.js";
import type { RawCollectionEntry } from "../../content-collections/types/internal.js";
import type { CollectionConfig } from "../../content-collections/types/collection.js";
import type { ContentCollectionEntry, DataCollectionEntry } from "../../content-collections/types/entry.js";

import {
	VIRTUAL_PREFIX,
	VIRTUAL_CONFIG_ID,
	VIRTUAL_TYPES_ID,
	isVirtualContentModule,
	extractCollectionName,
	getResolvedId,
	isResolvedVirtualModule,
	getOriginalId,
} from "../virtual-modules/constants.js";

import {
	generateConfigModule,
	generateCollectionModule,
	generateEmptyCollectionModule,
	generateUnknownCollectionModule,
	type CollectionData,
} from "../virtual-modules/collection-module-generator.js";

import { generateTypesModule, generateDeclarationFile } from "../virtual-modules/types-generator.js";

/**
 * Content Collections plugin options
 */
export interface ContentCollectionsPluginOptions {
	/**
	 * Path to the content directory
	 * @default 'src/content'
	 */
	contentPath?: string;

	/**
	 * Path to the content config file
	 * @default 'src/content/config.ts'
	 */
	configPath?: string;

	/**
	 * Enable automatic TypeScript type generation
	 * @default true
	 */
	generateTypes?: boolean;

	/**
	 * Output path for generated type declarations
	 * @default '.jay-js/content.d.ts'
	 */
	typesOutput?: string;

	/**
	 * Enable strict mode (fail on validation errors)
	 * @default true in production, false in development
	 */
	strict?: boolean;

	/**
	 * Watch for changes in dev mode
	 * @default true
	 */
	watch?: boolean;
}

/**
 * Internal state for the plugin
 */
interface PluginState {
	/** Loaded collection configurations */
	collections: Record<string, CollectionConfig>;

	/** Cached collection entries */
	entriesCache: Map<string, Array<ContentCollectionEntry | DataCollectionEntry>>;

	/** Vite dev server instance */
	server?: ViteDevServer;

	/** Content loaders */
	markdownLoader: MarkdownLoader;
	jsonLoader: JsonLoader;

	/** Root path */
	root: string;

	/** Whether in development mode */
	isDev: boolean;
}

/**
 * Create the Content Collections Vite plugin
 */
export function contentCollectionsPlugin(
	options: ContentCollectionsPluginOptions = {}
): Plugin {
	const {
		contentPath = "src/content",
		configPath = "src/content/config.ts",
		generateTypes = true,
		typesOutput = ".jay-js/content.d.ts",
		strict,
		watch = true,
	} = options;

	const state: PluginState = {
		collections: {},
		entriesCache: new Map(),
		markdownLoader: new MarkdownLoader(),
		jsonLoader: new JsonLoader({ parseYaml: true }),
		root: "",
		isDev: false,
	};

	/**
	 * Load the content config file
	 */
	async function loadConfig(): Promise<Record<string, CollectionConfig>> {
		const configFile = resolve(state.root, configPath);

		if (!existsSync(configFile)) {
			console.warn(`[jay-js] Content config not found at ${configFile}`);
			return {};
		}

		try {
			// For development, we need to import the config
			// We'll use a query param to bust the cache
			const configModule = await import(`${configFile}?t=${Date.now()}`);
			return configModule.collections || {};
		} catch (error) {
			console.error(`[jay-js] Failed to load content config:`, error);
			return {};
		}
	}

	/**
	 * Load entries for a collection
	 */
	async function loadCollectionEntries(
		collectionName: string,
		config: CollectionConfig
	): Promise<Array<ContentCollectionEntry | DataCollectionEntry>> {
		const collectionPath = resolve(state.root, contentPath, collectionName);

		if (!existsSync(collectionPath)) {
			console.warn(`[jay-js] Collection directory not found: ${collectionPath}`);
			return [];
		}

		const loader = config.type === "content" ? state.markdownLoader : state.jsonLoader;
		const extensions = config.type === "content" ? [".md", ".mdx"] : [".json", ".yaml", ".yml"];

		const rawEntries = await loader.load({
			baseDir: collectionPath,
			collection: collectionName,
			extensions,
		});

		// Validate and transform entries
		const entries: Array<ContentCollectionEntry | DataCollectionEntry> = [];
		const isStrict = strict ?? !state.isDev;

		for (const raw of rawEntries) {
			try {
				// Preprocess and validate data
				const preprocessed = preprocessFrontmatter(raw.rawData);
				const validatedData = validateEntryData(
					config.schema,
					preprocessed,
					{
						strict: isStrict,
						entryId: raw.id,
						filePath: raw.filePath,
					}
				);

				if (config.type === "content") {
					entries.push({
						id: raw.id,
						slug: raw.slug,
						body: raw.body || "",
						collection: collectionName,
						data: validatedData,
						render: async () => {
							const parsed = state.markdownLoader.parseMarkdown(
								raw._internal?.rawContent || raw.body || ""
							);
							return {
								html: parsed.html,
								headings: parsed.headings,
								remarkPluginFrontmatter: {},
							};
						},
					});
				} else {
					entries.push({
						id: raw.id,
						slug: raw.slug,
						collection: collectionName,
						data: validatedData,
					});
				}
			} catch (error) {
				if (isStrict) {
					throw error;
				}
				console.warn(`[jay-js] Validation error in ${raw.id}:`, error);
			}
		}

		return entries;
	}

	/**
	 * Generate and write type declarations
	 */
	async function writeTypeDeclarations(): Promise<void> {
		if (!generateTypes) return;

		const outputPath = resolve(state.root, typesOutput);
		const outputDir = dirname(outputPath);

		// Ensure directory exists
		if (!existsSync(outputDir)) {
			await mkdir(outputDir, { recursive: true });
		}

		const declarations = generateDeclarationFile(state.collections);
		await writeFile(outputPath, declarations, "utf-8");

		console.log(`[jay-js] Generated type declarations: ${outputPath}`);
	}

	/**
	 * Get or load collection entries
	 */
	async function getCollectionEntries(
		collectionName: string
	): Promise<Array<ContentCollectionEntry | DataCollectionEntry>> {
		// Check cache first
		if (state.entriesCache.has(collectionName)) {
			return state.entriesCache.get(collectionName)!;
		}

		// Load collection config
		const config = state.collections[collectionName];
		if (!config) {
			return [];
		}

		// Load entries
		const entries = await loadCollectionEntries(collectionName, config);

		// Cache entries
		state.entriesCache.set(collectionName, entries);

		return entries;
	}

	/**
	 * Invalidate collection cache
	 */
	function invalidateCollection(collectionName: string): void {
		state.entriesCache.delete(collectionName);
	}

	/**
	 * Invalidate all caches
	 */
	function invalidateAll(): void {
		state.entriesCache.clear();
	}

	return {
		name: "jay-js-content-collections",

		configResolved(config) {
			state.root = config.root;
			state.isDev = config.command === "serve";
		},

		async buildStart() {
			// Load collection configs
			state.collections = await loadConfig();
			invalidateAll();

			// Generate types
			await writeTypeDeclarations();
		},

		configureServer(server) {
			state.server = server;

			if (watch) {
				// Watch content directory for changes
				const watchPath = resolve(state.root, contentPath);

				server.watcher.add(watchPath);

				server.watcher.on("change", async (file) => {
					if (file.startsWith(watchPath)) {
						// Determine which collection was affected
						const relativePath = file.slice(watchPath.length + 1);
						const collectionName = relativePath.split("/")[0];

						if (collectionName && state.collections[collectionName]) {
							console.log(`[jay-js] Content changed: ${relativePath}`);
							invalidateCollection(collectionName);

							// Trigger HMR for the virtual module
							const virtualId = `${VIRTUAL_PREFIX}/${collectionName}`;
							const mod = server.moduleGraph.getModuleById(getResolvedId(virtualId));

							if (mod) {
								server.moduleGraph.invalidateModule(mod);
								server.ws.send({
									type: "full-reload",
								});
							}
						}
					}
				});

				// Watch config file
				const configFile = resolve(state.root, configPath);
				server.watcher.on("change", async (file) => {
					if (file === configFile) {
						console.log(`[jay-js] Config changed, reloading...`);
						state.collections = await loadConfig();
						invalidateAll();
						await writeTypeDeclarations();

						// Full reload on config change
						server.ws.send({
							type: "full-reload",
						});
					}
				});
			}
		},

		resolveId(id) {
			// Handle virtual modules
			if (isVirtualContentModule(id)) {
				return getResolvedId(id);
			}
			return null;
		},

		async load(id) {
			// Only handle resolved virtual modules
			if (!isResolvedVirtualModule(id)) {
				return null;
			}

			const originalId = getOriginalId(id);

			// Handle config module
			if (originalId === VIRTUAL_CONFIG_ID) {
				return generateConfigModule(state.collections);
			}

			// Handle types module
			if (originalId === VIRTUAL_TYPES_ID) {
				return generateTypesModule(state.collections);
			}

			// Handle collection module
			const collectionName = extractCollectionName(originalId);
			if (collectionName) {
				const config = state.collections[collectionName];

				if (!config) {
					return generateUnknownCollectionModule(collectionName);
				}

				const entries = await getCollectionEntries(collectionName);

				if (entries.length === 0) {
					return generateEmptyCollectionModule(collectionName);
				}

				const collectionData: CollectionData = {
					name: collectionName,
					type: config.type,
					entries,
				};

				return generateCollectionModule(collectionData);
			}

			return null;
		},

		// Handle markdown transforms for direct imports
		transform(code, id) {
			if ([".md", ".mdx"].includes(extname(id))) {
				const parsed = state.markdownLoader.parseMarkdown(code);
				return {
					code: `export default ${JSON.stringify({
						frontmatter: parsed.frontmatter,
						body: parsed.body,
						html: parsed.html,
						headings: parsed.headings,
					})};`,
					map: null,
				};
			}
			return null;
		},
	};
}

/**
 * Default export for Vite plugin
 */
export default contentCollectionsPlugin;
