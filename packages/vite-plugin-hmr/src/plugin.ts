// import { createFilter } from "@rollup/pluginutils";
import type { HmrContext, Plugin, ResolvedConfig } from "vite";
import type { THMROptions } from "./types.js";

const DEFAULT_OPTIONS: THMROptions = {
	preserveState: true,
	preserveScroll: false,
	logLevel: "info",
	include: ["**/*.ts", "**/*.js"],
	exclude: ["**/node_modules/**", "**/dist/**"],
};

// Simple filter function to replace @rollup/pluginutils
function createSimpleFilter(include?: string | string[], exclude?: string | string[]) {
	const includePatterns = Array.isArray(include) ? include : include ? [include] : ['**/*'];
	const excludePatterns = Array.isArray(exclude) ? exclude : exclude ? [exclude] : [];
	
	return (id: string) => {
		// Check exclude patterns first
		for (const pattern of excludePatterns) {
			if (pattern.includes('*')) {
				const regex = new RegExp(pattern.replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*'));
				if (regex.test(id)) return false;
			} else if (id.includes(pattern)) {
				return false;
			}
		}
		
		// Check include patterns
		for (const pattern of includePatterns) {
			if (pattern.includes('*')) {
				const regex = new RegExp(pattern.replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*'));
				if (regex.test(id)) return true;
			} else if (id.includes(pattern)) {
				return true;
			}
		}
		
		return false;
	};
}

export function jayJsHMR(options: THMROptions = {}): Plugin {
	const opts = { ...DEFAULT_OPTIONS, ...options };
	const filter = createSimpleFilter(opts.include, opts.exclude);

	return {
		name: "jay-js-hmr",
		enforce: "pre",

		configResolved(config: ResolvedConfig) {
			if (config.command === "build") return;

			if (!config.server?.hmr) {
				console.warn("[jay-js-hmr] HMR is disabled in Vite config");
			}
		},

		buildStart() {
			if (this.meta?.watchMode) {
				console.log("[jay-js-hmr] Hot Module Replacement enabled for Jay JS components");
			}
		},

		transform(code: string, id: string) {
			if (!filter(id)) return;
			if (!isJayJsComponent(code)) return;

			const componentId = generateComponentId(id);
			const hmrCode = generateHMRCode(code, componentId, opts);

			return {
				code: hmrCode,
				map: null,
			};
		},

		handleHotUpdate({ file, server }: HmrContext) {
			if (!filter(file)) return;
			if (!isJayJsComponent(file)) return;

			const modules = server.moduleGraph.getModulesByFile(file);
			if (!modules) return;

			const componentId = generateComponentId(file);

			server.ws.send({
				type: "custom",
				event: "jay-js-hmr-update",
				data: {
					componentId,
					file,
				},
			});

			return [...modules];
		},
	};
}

function isJayJsComponent(codeOrFile: string): boolean {
	let code = codeOrFile;

	if (codeOrFile.includes(".")) {
		try {
			const fs = require("node:fs");
			code = fs.readFileSync(codeOrFile, "utf-8");
		} catch {
			return false;
		}
	}

	const jayJsPatterns = [
		/import.*from\s+['"]@jay-js\/(system|elements|ui)['"]/,
		/import.*\{.*Base.*\}.*from\s+['"]@jay-js\/elements['"]/,
		/import.*\{.*State.*\}.*from\s+['"]@jay-js\/system['"]/,
		/Base\(/,
		/State\(/,
		/onmount:/,
		/onunmount:/,
		/render\(/,
	];

	return jayJsPatterns.some((pattern) => pattern.test(code));
}

function generateComponentId(filePath: string): string {
	return filePath.replace(/[^a-zA-Z0-9]/g, "_").replace(/_+/g, "_");
}

function generateHMRCode(originalCode: string, componentId: string, options: THMROptions): string {
	const runtimeInjection = `
// Jay JS HMR Runtime Injection
if (import.meta.hot && typeof window !== 'undefined') {
  if (!window.__jayjs_hmr__) {
    const { createHMRRuntime } = await import('@jay-js/vite-plugin-hmr');
    window.__jayjs_hmr__ = createHMRRuntime(${JSON.stringify(options)});
  }

  const componentId = '${componentId}';
  const hmr = window.__jayjs_hmr__;

  // Store original render function
  const originalExports = {};
  
  import.meta.hot.accept((newModule) => {
    if (newModule) {
      hmr.registry.updateComponent(componentId, newModule).catch(console.error);
    }
  });

  import.meta.hot.dispose(() => {
    hmr.registry.unregisterComponent(componentId);
  });
}

${originalCode}

// Component registration hook
if (import.meta.hot && typeof window !== 'undefined' && window.__jayjs_hmr__) {
  const hmr = window.__jayjs_hmr__;
  const componentId = '${componentId}';
  
  // Intercept component mounting
  const originalRender = globalThis.render;
  if (originalRender) {
    globalThis.render = function(component, container) {
      const element = originalRender(component, container);
      
      if (element && container) {
        hmr.registry.registerComponent({
          id: componentId + '_' + Date.now(),
          element,
          render: () => component(),
          states: new Map(),
          parent: container,
          mountCallbacks: [],
          unmountCallbacks: []
        });
      }
      
      return element;
    };
  }
}
`;

	return runtimeInjection;
}
