/**
 * HMR Service for Content Collections
 *
 * Centralized Hot Module Replacement service that handles:
 * - Watching content files (.md, .mdx)
 * - Watching content.config.ts
 * - Invalidating virtual modules
 * - Triggering browser updates
 * - Providing informative logs
 */

import { existsSync } from "node:fs";
import { basename, dirname, relative, resolve } from "node:path";
import type { ViteDevServer, ModuleNode } from "vite";
import { collectionsStore } from "./collections-store.js";

/**
 * HMR event types for Content Collections
 */
export const HMR_EVENTS = {
	/** Single collection was updated */
	COLLECTION_UPDATE: "jay-js:collection-update",
	/** All collections were reloaded */
	COLLECTIONS_RELOAD: "jay-js:collections-reload",
	/** Content config was changed */
	CONFIG_CHANGE: "jay-js:config-change",
	/** Types were regenerated */
	TYPES_REGENERATED: "jay-js:types-regenerated",
} as const;

/**
 * HMR change types
 */
export type HMRChangeType = "add" | "change" | "unlink";

/**
 * HMR update payload
 */
export interface HMRUpdatePayload {
	collection: string;
	file?: string;
	changeType?: HMRChangeType;
	timestamp: number;
}

/**
 * HMR statistics for debugging
 */
export interface HMRStats {
	totalUpdates: number;
	collectionUpdates: Map<string, number>;
	lastUpdate: number | null;
	configReloads: number;
}

/**
 * Log levels for HMR logger
 */
type LogLevel = "info" | "success" | "warn" | "error" | "debug";

/**
 * HMR Logger with colored console output
 */
class HMRServiceLogger {
	private enabled: boolean;
	private prefix = "[jay-js:hmr]";

	constructor(enabled = true) {
		this.enabled = enabled;
	}

	private formatMessage(level: LogLevel, message: string): string {
		const icons: Record<LogLevel, string> = {
			info: "ℹ️ ",
			success: "✅",
			warn: "⚠️ ",
			error: "❌",
			debug: "🔍",
		};
		return `${icons[level]} ${this.prefix} ${message}`;
	}

	info(message: string, ...args: unknown[]): void {
		if (this.enabled) {
			console.log(this.formatMessage("info", message), ...args);
		}
	}

	success(message: string, ...args: unknown[]): void {
		if (this.enabled) {
			console.log(this.formatMessage("success", message), ...args);
		}
	}

	warn(message: string, ...args: unknown[]): void {
		if (this.enabled) {
			console.warn(this.formatMessage("warn", message), ...args);
		}
	}

	error(message: string, ...args: unknown[]): void {
		console.error(this.formatMessage("error", message), ...args);
	}

	debug(message: string, ...args: unknown[]): void {
		if (this.enabled && process.env.DEBUG) {
			console.log(this.formatMessage("debug", message), ...args);
		}
	}

	// Specific HMR log methods
	fileChanged(collection: string, file: string, changeType: HMRChangeType): void {
		const changeIcons: Record<HMRChangeType, string> = {
			add: "➕",
			change: "📝",
			unlink: "🗑️ ",
		};
		const fileName = basename(file);
		this.info(
			`${changeIcons[changeType]} ${collection}/${fileName} (${changeType})`,
		);
	}

	collectionUpdated(collection: string, entryCount: number): void {
		this.success(`Collection "${collection}" updated (${entryCount} entries)`);
	}

	configReloaded(): void {
		this.success("content.config.ts reloaded");
	}

	typesRegenerated(path: string): void {
		this.success(`Types regenerated: ${path}`);
	}

	virtualModuleInvalidated(moduleId: string): void {
		this.debug(`Virtual module invalidated: ${moduleId}`);
	}

	watcherStarted(directories: string[]): void {
		this.info(`Watching ${directories.length} collection directories`);
	}

	hmrEnabled(): void {
		this.success("HMR enabled for Content Collections");
	}
}

/**
 * Virtual module ID prefixes
 */
const VIRTUAL_PREFIX = "virtual:collections/";
const RESOLVED_PREFIX = "\0virtual:collections/";

/**
 * HMR Service class
 *
 * Manages hot module replacement for content collections,
 * providing a unified API for watching, invalidating, and updating.
 */
export class HMRService {
	private server: ViteDevServer | null = null;
	private root: string = "";
	private watchedDirs: Set<string> = new Set();
	private stats: HMRStats = {
		totalUpdates: 0,
		collectionUpdates: new Map(),
		lastUpdate: null,
		configReloads: 0,
	};
	private logger: HMRServiceLogger;

	constructor(enableLogging = true) {
		this.logger = new HMRServiceLogger(enableLogging);
	}

	/**
	 * Initialize the HMR service with a Vite dev server
	 */
	initialize(server: ViteDevServer, root: string): void {
		this.server = server;
		this.root = root;
		this.logger.hmrEnabled();
	}

	/**
	 * Check if HMR is available
	 */
	isAvailable(): boolean {
		return this.server !== null;
	}

	/**
	 * Get the Vite dev server
	 */
	getServer(): ViteDevServer | null {
		return this.server;
	}

	/**
	 * Get HMR statistics
	 */
	getStats(): HMRStats {
		return { ...this.stats };
	}

	/**
	 * Reset HMR statistics
	 */
	resetStats(): void {
		this.stats = {
			totalUpdates: 0,
			collectionUpdates: new Map(),
			lastUpdate: null,
			configReloads: 0,
		};
	}

	/**
	 * Watch a collection directory for changes
	 */
	watchDirectory(absolutePath: string, collectionName: string): void {
		if (!this.server || !existsSync(absolutePath)) return;

		if (this.watchedDirs.has(absolutePath)) return;

		this.server.watcher.add(absolutePath);
		this.watchedDirs.add(absolutePath);
		this.logger.debug(`Watching directory: ${absolutePath}`);
	}

	/**
	 * Watch the content.config.ts file
	 */
	watchConfigFile(configPath: string): void {
		if (!this.server || !existsSync(configPath)) return;

		this.server.watcher.add(configPath);
		this.logger.debug(`Watching config: ${configPath}`);
	}

	/**
	 * Find which collection a file belongs to
	 */
	findCollectionForFile(filePath: string): string | null {
		for (const name of collectionsStore.getNames()) {
			const config = collectionsStore.getConfig(name);
			if (config) {
				const absoluteDir = resolve(this.root, config.directory);
				if (filePath.startsWith(absoluteDir)) {
					return name;
				}
			}
		}
		return null;
	}

	/**
	 * Invalidate a virtual module for a collection
	 */
	invalidateVirtualModule(collectionName: string): boolean {
		if (!this.server) return false;

		const moduleId = `${RESOLVED_PREFIX}${collectionName}`;
		const mod = this.server.moduleGraph.getModuleById(moduleId);

		if (mod) {
			this.server.moduleGraph.invalidateModule(mod);
			this.logger.virtualModuleInvalidated(moduleId);
			return true;
		}

		return false;
	}

	/**
	 * Invalidate all virtual collection modules
	 */
	invalidateAllVirtualModules(): number {
		if (!this.server) return 0;

		let count = 0;
		for (const name of collectionsStore.getNames()) {
			if (this.invalidateVirtualModule(name)) {
				count++;
			}
		}

		return count;
	}

	/**
	 * Send a custom HMR event to the client
	 */
	sendUpdate(event: string, data: HMRUpdatePayload): void {
		if (!this.server) return;

		this.server.ws.send({
			type: "custom",
			event,
			data,
		});

		// Update stats
		this.stats.totalUpdates++;
		this.stats.lastUpdate = Date.now();

		const collectionCount =
			this.stats.collectionUpdates.get(data.collection) || 0;
		this.stats.collectionUpdates.set(data.collection, collectionCount + 1);
	}

	/**
	 * Handle a content file change
	 */
	handleContentChange(
		collectionName: string,
		filePath: string,
		changeType: HMRChangeType,
		entryCount?: number,
	): void {
		// Log the change
		this.logger.fileChanged(collectionName, filePath, changeType);

		// Invalidate virtual module
		this.invalidateVirtualModule(collectionName);

		// Send update to client
		this.sendUpdate(HMR_EVENTS.COLLECTION_UPDATE, {
			collection: collectionName,
			file: basename(filePath),
			changeType,
			timestamp: Date.now(),
		});

		// Log collection update
		if (entryCount !== undefined) {
			this.logger.collectionUpdated(collectionName, entryCount);
		}
	}

	/**
	 * Handle config file change - triggers full reload
	 */
	handleConfigChange(): void {
		if (!this.server) return;

		this.stats.configReloads++;
		this.logger.configReloaded();

		// Invalidate all virtual modules
		this.invalidateAllVirtualModules();

		// Send full reload
		this.server.ws.send({ type: "full-reload" });

		// Also send custom event for listeners
		this.server.ws.send({
			type: "custom",
			event: HMR_EVENTS.CONFIG_CHANGE,
			data: { timestamp: Date.now() },
		});
	}

	/**
	 * Trigger a full page reload
	 */
	triggerFullReload(reason?: string): void {
		if (!this.server) return;

		if (reason) {
			this.logger.info(`Full reload: ${reason}`);
		}

		this.server.ws.send({ type: "full-reload" });
	}

	/**
	 * Notify that types were regenerated
	 */
	notifyTypesRegenerated(typesPath: string): void {
		if (!this.server) return;

		this.logger.typesRegenerated(typesPath);

		this.server.ws.send({
			type: "custom",
			event: HMR_EVENTS.TYPES_REGENERATED,
			data: { path: typesPath, timestamp: Date.now() },
		});
	}

	/**
	 * Get affected modules for a collection (importers)
	 */
	getAffectedModules(collectionName: string): ModuleNode[] {
		if (!this.server) return [];

		const moduleId = `${RESOLVED_PREFIX}${collectionName}`;
		const mod = this.server.moduleGraph.getModuleById(moduleId);

		if (mod?.importers) {
			return Array.from(mod.importers);
		}

		return [];
	}

	/**
	 * Check if a file is a content file (.md, .mdx)
	 */
	isContentFile(filePath: string): boolean {
		return /\.(md|mdx)$/i.test(filePath);
	}

	/**
	 * Check if a file is the content config
	 */
	isConfigFile(filePath: string): boolean {
		return /content\.config\.(ts|js|mjs)$/.test(filePath);
	}

	/**
	 * Cleanup watchers and resources
	 */
	cleanup(): void {
		this.watchedDirs.clear();
		this.resetStats();
	}
}

/**
 * Singleton instance of HMR Service
 */
export const hmrService = new HMRService();

/**
 * Create a new HMR Service instance (for testing or custom configurations)
 */
export function createHMRService(enableLogging = true): HMRService {
	return new HMRService(enableLogging);
}
