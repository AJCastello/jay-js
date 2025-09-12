export { jayJsHMR } from "./plugin.js";
export { createHMRRegistry } from "./registry.js";
export { createHMRRuntime, interceptRenderFunction } from "./runtime.js";
export type {
	TComponentInfo,
	THMROptions,
	THMRRegistry,
	THMRRuntime,
} from "./types.js";

import { jayJsHMR } from "./plugin.js";
export default jayJsHMR;
