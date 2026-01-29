/**
 * Content Config Plugin
 *
 * Vite plugin that automatically detects and loads content.config.ts,
 * validates collections, and integrates with the collections store.
 *
 * This plugin:
 * 1. Detects content.config.ts in the project root
 * 2. Loads and validates the collections configuration
 * 3. Scans directories and populates the collections store
 * 4. Watches for changes and triggers HMR
 *
 * @example
 * ```ts
 * // vite.config.ts
 * import { contentConfigPlugin } from '@jay-js/static/vite-plugin';
 *
 * export default defineConfig({
 *   plugins: [contentConfigPlugin()],
 * });
 * ```
 */

import { existsSync } from "node:fs";
import { resolve, relative } from "node:path";
import type { Plugin, ViteDevServer, ResolvedConfig } from "vite";
import {
	loadContentConfig,
	type ContentConfigResult,
} from "../services/load-content-config.js";
import {
	validateCollectionsConfig,
	formatValidationErrors,
} from "../services/validate-config.js";
import { collectionsStore } from "../services/collections-store.js";
import { scanCollection, type ScanResult } from "../services/collection-scanner.js";
import {
	writeGeneratedTypes,
	generateTypesSummary,
	getTsconfigRecommendation,
} from "../services/generate-types.js";
import type { ProcessedCollectionConfig } from "../../collections/types.js";

/**
 * Plugin options
 */
export interface ContentConfigPluginOptions {
	/**
	 * Custom path to content.config.ts
	 * If not provided, plugin will search common locations
	 */
	configPath?: string;

	/**
	 * Enable strict validation mode
	 * When true, warnings are treated as errors
	 * @default false in development, true in production
	 */
	strict?: boolean;

	/**
	 * Check if collection directories exist
	 * @default true
	 */
	checkDirectories?: boolean;

	/**
	 * Enable verbose logging
	 * @default false
	 */
	verbose?: boolean;

	/**
	 * Generate TypeScript declarations
	 * @default true
	 */
	generateTypes?: boolean;

	/**
	 * Output path for generated types
	 * @default '.jay-js/collections.d.ts'
	 */
	typesOutput?: string;
}

/**
 * Plugin state
 */
interface PluginState {
	/** Loaded config result */
	config: ContentConfigResult | null;
	/** Project root */
	root: string;
	/** Is development mode */
	isDev: boolean;
	/** Vite server (in dev mode) */
	server: ViteDevServer | null;
	/** Resolved plugin options */
	options: Required<ContentConfigPluginOptions>;
}

/**
 * Default plugin options
 */
const DEFAULT_OPTIONS: Required<ContentConfigPluginOptions> = {
	configPath: "",
	strict: false,
	checkDirectories: true,
	verbose: false,
	generateTypes: true,
	typesOutput: ".jay-js/collections.d.ts",
};

/**
 * Log message with prefix
 */
function log(state: PluginState, message: string, level: "info" | "warn" | "error" = "info"): void {
	const prefix = "[jay-js/static]";

	if (level === "error") {
		console.error(`${prefix} ${message}`);
	} else if (level === "warn") {
		console.warn(`${prefix} ${message}`);
	} else if (state.options.verbose || level === "info") {
		console.log(`${prefix} ${message}`);
	}
}

/**
 * Scan and load all entries for a collection
 */
async function loadCollectionEntries(
	name: string,
	config: ProcessedCollectionConfig,
	root: string,
): Promise<ScanResult> {
	// scanCollection expects: (config, collectionName, rootPath)
	return scanCollection(config, name, root);
}

/**
 * Process all collections and populate the store
 */
async function processCollections(
	state: PluginState,
): Promise<void> {
	if (!state.config) return;

	const { collections } = state.config;
	const collectionNames = Object.keys(collections);

	log(state, `Processing ${collectionNames.length} collection(s)...`);

	for (const [name, config] of Object.entries(collections)) {
		try {
			// Register collection in store
			collectionsStore.register(name, config);

			// Scan and load entries
			const result = await loadCollectionEntries(name, config, state.root);

			if (result.errors.length > 0) {
				for (const error of result.errors) {
					log(state, `Error in ${name}/${error.filePath}: ${error.message}`, "warn");
				}
			}

			// Update store with entries
			collectionsStore.setEntries(name, result.entries);

			if (state.options.verbose) {
				log(state, `  ✓ ${name}: ${result.processedCount} entries`);
			}
		} catch (error) {
			log(
				state,
				`Failed to process collection '${name}': ${error instanceof Error ? error.message : String(error)}`,
				"error",
			);
		}
	}

	log(state, `Loaded ${collectionsStore.getNames().length} collection(s) into store`);
}

/**
 * Watch directories for collection content files
 */
function setupWatchers(state: PluginState): void {
	if (!state.server || !state.config) return;

	const { server, config, root } = state;
	const configPath = config.configPath;

	// Watch content.config.ts for changes
	if (configPath) {
		collectionsStore.setConfigPath(configPath);

		server.watcher.add(configPath);

		server.watcher.on("change", async (file) => {
			if (file === configPath) {
				log(state, "Config file changed, reloading...");

				try {
					// Clear store
					collectionsStore.clear();

					// Reload config with cache busting
					state.config = await loadContentConfig({
						root,
						configPath: state.options.configPath || undefined,
						bustCache: true,
					});

					if (state.config) {
						// Validate
						const validation = validateCollectionsConfig(
							state.config.collections,
							{ root, checkDirectories: state.options.checkDirectories },
						);

						if (!validation.valid) {
							log(state, formatValidationErrors(validation), "error");
							return;
						}

						// Reprocess
						await processCollections(state);

						// Regenerate types
						if (state.options.generateTypes && state.config) {
							try {
								const result = await writeGeneratedTypes(
									state.config.collections,
									{
										root,
										outputDir: state.options.typesOutput,
									},
								);
								log(state, `Types regenerated: ${result.typesPath}`);
							} catch (error) {
								const message =
									error instanceof Error ? error.message : String(error);
								log(state, `Failed to regenerate types: ${message}`, "error");
							}
						}

						// Trigger full reload
						server.ws.send({ type: "full-reload" });

						log(state, "Config reloaded successfully");
					}
				} catch (error) {
					log(
						state,
						`Failed to reload config: ${error instanceof Error ? error.message : String(error)}`,
						"error",
					);
				}
			}
		});
	}

	// Watch collection directories for content changes
	for (const [name, config] of Object.entries(state.config.collections)) {
		const absoluteDir = resolve(root, config.directory);

		if (existsSync(absoluteDir)) {
			server.watcher.add(absoluteDir);

			server.watcher.on("change", async (file) => {
				if (file.startsWith(absoluteDir)) {
					const relativePath = relative(absoluteDir, file);
					log(state, `Content changed: ${name}/${relativePath}`);

					try {
						// Rescan just this collection
						const result = await loadCollectionEntries(name, config, root);
						collectionsStore.setEntries(name, result.entries);

						// Trigger HMR
						server.ws.send({
							type: "custom",
							event: "jay-js:collection-update",
							data: { collection: name },
						});
					} catch (error) {
						log(
							state,
							`Failed to update collection '${name}': ${error instanceof Error ? error.message : String(error)}`,
							"warn",
						);
					}
				}
			});

			// Also watch for new files
			server.watcher.on("add", async (file) => {
				if (file.startsWith(absoluteDir)) {
					const relativePath = relative(absoluteDir, file);
					log(state, `New file: ${name}/${relativePath}`);

					const result = await loadCollectionEntries(name, config, root);
					collectionsStore.setEntries(name, result.entries);

					server.ws.send({
						type: "custom",
						event: "jay-js:collection-update",
						data: { collection: name },
					});
				}
			});

			// Watch for file deletions
			server.watcher.on("unlink", async (file) => {
				if (file.startsWith(absoluteDir)) {
					const relativePath = relative(absoluteDir, file);
					log(state, `File deleted: ${name}/${relativePath}`);

					const result = await loadCollectionEntries(name, config, root);
					collectionsStore.setEntries(name, result.entries);

					server.ws.send({
						type: "custom",
						event: "jay-js:collection-update",
						data: { collection: name },
					});
				}
			});
		}
	}

	log(state, "Watching for content changes...");
}

/**
 * Content Config Plugin
 *
 * Automatically loads content.config.ts and manages content collections.
 */
export function contentConfigPlugin(
	userOptions: ContentConfigPluginOptions = {},
): Plugin {
	const state: PluginState = {
		config: null,
		root: "",
		isDev: false,
		server: null,
		options: { ...DEFAULT_OPTIONS, ...userOptions },
	};

	return {
		name: "jay-js-content-config",
		enforce: "pre",

		/**
		 * Store resolved config
		 */
		configResolved(config: ResolvedConfig) {
			state.root = config.root;
			state.isDev = config.command === "serve";

			// Adjust strict mode based on environment
			if (userOptions.strict === undefined) {
				state.options.strict = !state.isDev;
			}
		},

		/**
		 * Load config at build start
		 */
		async buildStart() {
			// Clear any previous state
			collectionsStore.clear();

			// Load content.config.ts
			state.config = await loadContentConfig({
				root: state.root,
				configPath: state.options.configPath || undefined,
				bustCache: state.isDev,
			});

			if (!state.config) {
				// No config found - collections API disabled
				return;
			}

			// Validate configuration
			const validation = validateCollectionsConfig(
				state.config.collections,
				{
					root: state.root,
					checkDirectories: state.options.checkDirectories,
					strict: state.options.strict,
				},
			);

			// Log validation results
			if (!validation.valid) {
				const message = formatValidationErrors(validation);
				log(state, message, "error");

				if (state.options.strict || !state.isDev) {
					throw new Error("Content config validation failed");
				}
			} else if (validation.warnings.length > 0) {
				log(state, formatValidationErrors(validation), "warn");
			} else {
				log(state, validation.summary);
			}

			// Process collections
			await processCollections(state);

			// Generate TypeScript declarations if enabled
			if (state.options.generateTypes && state.config) {
				try {
					const result = await writeGeneratedTypes(
						state.config.collections,
						{
							root: state.root,
							outputDir: state.options.typesOutput,
						},
					);
					const summary = generateTypesSummary(state.config.collections);
					log(state, `Types generated: ${result.typesPath}`);
					log(state, summary);

					// Log tsconfig recommendation on first generation
					if (state.isDev) {
						const recommendation = getTsconfigRecommendation(state.root);
						if (recommendation) {
							log(state, recommendation, "warn");
						}
					}
				} catch (error) {
					const message =
						error instanceof Error ? error.message : String(error);
					log(state, `Failed to generate types: ${message}`, "error");
				}
			}
		},

		/**
		 * Setup dev server with file watching
		 */
		configureServer(server: ViteDevServer) {
			state.server = server;

			// Setup watchers after server is ready
			server.httpServer?.once("listening", () => {
				if (state.config) {
					setupWatchers(state);
				}
			});
		},

		/**
		 * Handle build close
		 */
		buildEnd() {
			// Cleanup is handled automatically
		},
	};
}

export default contentConfigPlugin;
