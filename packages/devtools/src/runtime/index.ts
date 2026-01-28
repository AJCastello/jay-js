export { JayJsDevtoolsRuntime } from "./devtools.js";
export type { DevtoolsPanel } from "./devtools.js";

// Inspector runtime
export {
	__jayjs_inspector__,
	getInspectorMetadata,
	isInspectorInstrumented,
	findInstrumentedElement,
	INSPECTOR_DATA_ATTRS,
} from "./inspector.js";

// Debug wrapper
export { __jayjs_debug__, __jayjs_debug_element__, isDebugAvailable } from "./debug.js";

// Client entry (auto-initializes devtools)
export { initDevtools } from "./client.js";
