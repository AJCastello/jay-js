/**
 * Client entry script para o Jay JS DevTools
 *
 * Este script é injetado no HTML pelo plugin Vite.
 * Ele inicializa o devtools e registra os handlers globais.
 */

import type { InspectorComponentMetadata } from "../panels/inspector/types.js";
import type { ResolvedDevtoolsOptions } from "../plugin/types.js";
import { InspectorPanel } from "../panels/inspector/panel.js";
import { JayJsDevtoolsRuntime } from "./devtools.js";

/**
 * Declare window types for devtools
 */
declare global {
	interface Window {
		__JAYJS_DEVTOOLS_CONFIG__?: ResolvedDevtoolsOptions;
		__JAYJS_DEVTOOLS__?: JayJsDevtoolsRuntime;
		__jayjsDevtools?: {
			registerElement: (element: HTMLElement, metadata: InspectorComponentMetadata) => void;
		};
	}
}

/**
 * Initialize the devtools with the provided configuration
 */
function initDevtools(): JayJsDevtoolsRuntime | null {
	// Get config from global (injected by plugin)
	const config = window.__JAYJS_DEVTOOLS_CONFIG__;

	if (!config) {
		console.warn("[Jay JS DevTools] Configuration not found. Make sure the plugin is loaded.");
		return null;
	}

	// Create devtools runtime
	const devtools = new JayJsDevtoolsRuntime(config);

	// Register inspector panel if enabled
	if (config.inspector) {
		const inspectorPanel = new InspectorPanel(config);
		devtools.registerPanel(inspectorPanel);
	}

	// Expose global API for debug wrappers
	window.__jayjsDevtools = {
		registerElement: (element: HTMLElement, metadata: InspectorComponentMetadata) => {
			const inspector = devtools.getPanel<InspectorPanel>("inspector");
			if (inspector?.registerElement) {
				inspector.registerElement(element, metadata);
			}
		},
	};

	console.log("[Jay JS DevTools] Client initialized");

	return devtools;
}

/**
 * Auto-initialize when DOM is ready
 */
function autoInit(): void {
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", () => {
			initDevtools();
		});
	} else {
		// DOM already loaded
		initDevtools();
	}
}

// Auto-initialize
autoInit();

// Export for manual initialization if needed
export { initDevtools };
