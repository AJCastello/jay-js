/**
 * @file HMR Types for Jay JS
 * @description Type definitions for Hot Module Replacement system
 */

/**
 * Component options for HMR registration
 */
export interface ComponentOptions {
	/** Source file location */
	location?: string;
	/** Hash signature of the component for granular updates */
	signature?: string;
	/** Function to get external dependencies */
	dependencies?: () => Record<string, unknown>;
}

/**
 * Registration data for a component in the HMR registry
 */
export interface ComponentRegistrationData<P = unknown> extends ComponentOptions {
	/** Unique component identifier (usually component name + file) */
	id: string;
	/** The actual component function */
	component: ComponentFunction<P>;
	/** Proxy that wraps the component for HMR updates */
	proxy: ComponentFunction<P>;
	/** Function to update the component reference */
	update: (factory: () => ComponentFunction) => void;
	/** List of DOM elements rendered by this component (element ID strings for cleanup) */
	instances: Set<string>;
}

/**
 * HMR Registry that holds all registered components
 */
export interface HMRRegistry {
	components: Map<string, ComponentRegistrationData>;
}

/**
 * Vite HMR API types
 */
export interface ViteHotContext {
	readonly data: Record<string, unknown>;
	accept(cb?: (mod: unknown) => void): void;
	accept(dep: string, cb: (mod: unknown) => void): void;
	accept(deps: readonly string[], cb: (mods: Array<unknown | undefined>) => void): void;
	dispose(cb: (data: Record<string, unknown>) => void): void;
	prune(cb: (data: Record<string, unknown>) => void): void;
	invalidate(message?: string): void;
	on<T extends string>(event: T, cb: (payload: unknown) => void): void;
	off<T extends string>(event: T, cb: (payload: unknown) => void): void;
	send<T extends string>(event: T, data?: unknown): void;
}

/**
 * Extended ImportMeta with HMR support
 */
export interface ImportMetaWithHot {
	hot?: ViteHotContext;
}

/**
 * HMR module data persisted between updates
 */
export interface HMRData {
	"jayjs-hmr"?: HMRRegistry;
	"jayjs-hmr-prev"?: HMRRegistry;
}

/**
 * Component function type
 */
export type ComponentFunction<P = unknown> = (props: P) => HTMLElement | Promise<HTMLElement>;

/**
 * HMR update result
 */
export interface HMRUpdateResult {
	success: boolean;
	invalidated: boolean;
	componentsUpdated: string[];
}
