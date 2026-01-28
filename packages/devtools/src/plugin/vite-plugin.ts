import type { Plugin, ViteDevServer } from "vite";
import { exec } from "node:child_process";
import type { JayJsDevtoolsOptions, ResolvedDevtoolsOptions } from "./types.js";
import { DEFAULT_DEVTOOLS_OPTIONS } from "./types.js";

/**
 * Resolve as opções do devtools, aplicando os defaults
 */
function resolveOptions(options: JayJsDevtoolsOptions): ResolvedDevtoolsOptions {
	return {
		enabled: options.enabled ?? (process.env.NODE_ENV === "development" || process.env.NODE_ENV === undefined),
		inspector: options.inspector ?? DEFAULT_DEVTOOLS_OPTIONS.inspector,
		statePanel: options.statePanel ?? DEFAULT_DEVTOOLS_OPTIONS.statePanel,
		queryPanel: options.queryPanel ?? DEFAULT_DEVTOOLS_OPTIONS.queryPanel,
		routerPanel: options.routerPanel ?? DEFAULT_DEVTOOLS_OPTIONS.routerPanel,
		editor: options.editor ?? DEFAULT_DEVTOOLS_OPTIONS.editor,
		activationKey: options.activationKey ?? DEFAULT_DEVTOOLS_OPTIONS.activationKey,
		overlayStyles: {
			...DEFAULT_DEVTOOLS_OPTIONS.overlayStyles,
			...options.overlayStyles,
		},
		include: options.include ?? DEFAULT_DEVTOOLS_OPTIONS.include,
		exclude: options.exclude ?? DEFAULT_DEVTOOLS_OPTIONS.exclude,
	};
}

/**
 * Mapeia o editor para o comando do terminal
 */
function getEditorCommand(editor: string): string {
	const editorCommands: Record<string, string> = {
		vscode: "code",
		code: "code",
		cursor: "cursor",
		webstorm: "webstorm",
		atom: "atom",
	};
	return editorCommands[editor] || "code";
}

/**
 * Abre um arquivo no editor especificado
 */
function openInEditor(file: string, line: number, column: number, editor: string): void {
	const editorCmd = getEditorCommand(editor);
	const command = `${editorCmd} --goto "${file}:${line}:${column}"`;

	exec(command, (error) => {
		if (error) {
			console.error(`[Jay JS DevTools] Failed to open editor: ${error.message}`);
		}
	});
}

/**
 * Plugin Vite principal do Jay JS DevTools
 *
 * @example
 * ```typescript
 * // vite.config.ts
 * import { defineConfig } from 'vite';
 * import { jayJsDevtools } from '@jay-js/devtools';
 *
 * export default defineConfig({
 *   plugins: [
 *     jayJsDevtools({
 *       inspector: true,
 *       statePanel: true,
 *       editor: 'code',
 *       activationKey: 'shift+click',
 *     }),
 *   ],
 * });
 * ```
 */
export function jayJsDevtools(options: JayJsDevtoolsOptions = {}): Plugin {
	const resolvedOptions = resolveOptions(options);

	// Se devtools está desabilitado, retorna plugin vazio
	if (!resolvedOptions.enabled) {
		return {
			name: "jayjs-devtools-disabled",
		};
	}

	return {
		name: "jayjs-devtools",
		enforce: "pre",

		/**
		 * Configura o servidor de desenvolvimento
		 */
		configureServer(server: ViteDevServer) {
			// Middleware para abrir arquivos no editor
			server.middlewares.use("/__jayjs-devtools/open-in-editor", (req, res) => {
				const url = new URL(req.url || "", `http://${req.headers.host}`);
				const file = url.searchParams.get("file");
				const line = Number.parseInt(url.searchParams.get("line") || "1", 10);
				const column = Number.parseInt(url.searchParams.get("column") || "1", 10);

				if (file) {
					openInEditor(file, line, column, resolvedOptions.editor);
					res.writeHead(200, { "Content-Type": "application/json" });
					res.end(JSON.stringify({ success: true }));
				} else {
					res.writeHead(400, { "Content-Type": "application/json" });
					res.end(JSON.stringify({ error: "Missing file parameter" }));
				}
			});

			console.log("[Jay JS DevTools] Plugin initialized");
			console.log(`  - Inspector: ${resolvedOptions.inspector ? "enabled" : "disabled"}`);
			console.log(`  - State Panel: ${resolvedOptions.statePanel ? "enabled" : "disabled"}`);
			console.log(`  - Editor: ${resolvedOptions.editor}`);
			console.log(`  - Activation Key: ${resolvedOptions.activationKey}`);
		},

		/**
		 * Injeta o script de runtime no HTML
		 */
		transformIndexHtml() {
			// Serializa a configuração de forma segura
			const configJson = JSON.stringify(resolvedOptions);

			return [
				{
					tag: "script",
					attrs: { type: "module" },
					children: `
						(function() {
							window.__JAYJS_DEVTOOLS_CONFIG__ = ${configJson};
							
							// Carrega o runtime dinamicamente quando disponível
							import('@jay-js/devtools/runtime').then(({ JayJsDevtoolsRuntime }) => {
								if (!window.__JAYJS_DEVTOOLS__) {
									window.__JAYJS_DEVTOOLS__ = new JayJsDevtoolsRuntime(window.__JAYJS_DEVTOOLS_CONFIG__);
								}
							}).catch(() => {
								console.warn('[Jay JS DevTools] Runtime not available');
							});
						})();
					`,
					injectTo: "body" as const,
				},
			];
		},

		/**
		 * Transforma o código fonte (placeholder para transformações futuras)
		 */
		transform(_code: string, _id: string) {
			// Por enquanto, não faz transformações
			// Será implementado quando os painéis forem adicionados
			return null;
		},
	};
}
