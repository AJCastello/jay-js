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
 * Gera o código do runtime inline para injeção no HTML
 */
function getInlineRuntimeScript(configJson: string): string {
return `
(function() {
'use strict';

var config = ${configJson};

function JayJsDevtoolsRuntime(cfg) {
this.config = cfg;
this.panels = new Map();
this.container = null;
this.isOpen = false;
this.activePanel = null;
this.init();
}

JayJsDevtoolsRuntime.prototype.init = function() {
window.__JAYJS_DEVTOOLS__ = this;
window.__JAYJS_DEVTOOLS_CONFIG__ = this.config;
this.createContainer();
this.bindKeyboardShortcuts();
console.log("[Jay JS DevTools] Runtime initialized");
};

JayJsDevtoolsRuntime.prototype.registerPanel = function(panel) {
if (this.panels.has(panel.id)) return;
this.panels.set(panel.id, panel);
panel.init();
if (this.panels.size === 1) this.activePanel = panel.id;
this.updatePanelTabs();
};

JayJsDevtoolsRuntime.prototype.unregisterPanel = function(id) {
var panel = this.panels.get(id);
if (panel) {
panel.destroy();
this.panels.delete(id);
this.updatePanelTabs();
}
};

JayJsDevtoolsRuntime.prototype.getPanel = function(id) {
return this.panels.get(id);
};

JayJsDevtoolsRuntime.prototype.toggle = function() {
this.isOpen = !this.isOpen;
if (this.container) {
this.container.style.display = this.isOpen ? "flex" : "none";
if (this.isOpen) this.renderActivePanel();
}
};

JayJsDevtoolsRuntime.prototype.open = function() { if (!this.isOpen) this.toggle(); };
JayJsDevtoolsRuntime.prototype.close = function() { if (this.isOpen) this.toggle(); };
JayJsDevtoolsRuntime.prototype.getConfig = function() { return this.config; };
JayJsDevtoolsRuntime.prototype.isVisible = function() { return this.isOpen; };

JayJsDevtoolsRuntime.prototype.createContainer = function() {
var self = this;
this.container = document.createElement("div");
this.container.id = "jayjs-devtools-container";
this.container.style.cssText = "position:fixed;bottom:0;right:0;width:420px;height:320px;background:#1e1e1e;border:1px solid #333;border-radius:8px 0 0 0;z-index:999998;display:none;flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#e0e0e0;font-size:12px;box-shadow:-2px -2px 10px rgba(0,0,0,0.3)";

var header = document.createElement("div");
header.style.cssText = "display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#252525;border-bottom:1px solid #333;border-radius:8px 0 0 0";

var title = document.createElement("span");
title.textContent = "🛠️ Jay JS DevTools";
title.style.cssText = "font-weight:600;font-size:13px;color:#41b883";

var closeBtn = document.createElement("button");
closeBtn.textContent = "✕";
closeBtn.style.cssText = "background:none;border:none;color:#888;cursor:pointer;font-size:14px;padding:2px 6px;border-radius:4px";
closeBtn.onclick = function() { self.close(); };
closeBtn.onmouseenter = function() { closeBtn.style.background = "#333"; closeBtn.style.color = "#fff"; };
closeBtn.onmouseleave = function() { closeBtn.style.background = "none"; closeBtn.style.color = "#888"; };

header.appendChild(title);
header.appendChild(closeBtn);

var tabs = document.createElement("div");
tabs.id = "jayjs-devtools-tabs";
tabs.style.cssText = "display:flex;background:#2a2a2a;border-bottom:1px solid #333;padding:0 8px";

var content = document.createElement("div");
content.id = "jayjs-devtools-content";
content.style.cssText = "flex:1;overflow:auto;padding:12px";

var info = document.createElement("div");
info.id = "jayjs-devtools-info";
info.style.cssText = "color:#888;text-align:center;padding:40px 20px";
info.innerHTML = '<div style="font-size:24px;margin-bottom:8px">🛠️</div><div>Nenhum painel ativo</div><div style="font-size:11px;margin-top:8px">Pressione <kbd style="background:#333;padding:2px 6px;border-radius:3px">Shift+Alt+D</kbd> para fechar</div>';
content.appendChild(info);

this.container.appendChild(header);
this.container.appendChild(tabs);
this.container.appendChild(content);
document.body.appendChild(this.container);
};

JayJsDevtoolsRuntime.prototype.updatePanelTabs = function() {
var self = this;
var tabs = document.getElementById("jayjs-devtools-tabs");
if (!tabs) return;
tabs.innerHTML = "";
this.panels.forEach(function(panel) {
var tab = document.createElement("button");
tab.textContent = panel.name;
var isActive = panel.id === self.activePanel;
tab.style.cssText = "background:" + (isActive ? "#1e1e1e" : "transparent") + ";border:none;border-bottom:" + (isActive ? "2px solid #41b883" : "2px solid transparent") + ";color:" + (isActive ? "#fff" : "#888") + ";padding:8px 12px;cursor:pointer;font-size:11px;font-weight:500";
tab.onclick = function() {
self.activePanel = panel.id;
self.updatePanelTabs();
self.renderActivePanel();
};
tabs.appendChild(tab);
});
};

JayJsDevtoolsRuntime.prototype.renderActivePanel = function() {
var content = document.getElementById("jayjs-devtools-content");
var info = document.getElementById("jayjs-devtools-info");
if (!content) return;

if (this.activePanel) {
var panel = this.panels.get(this.activePanel);
if (panel) {
var rendered = panel.render();
if (rendered) {
if (info) info.style.display = "none";
Array.from(content.children).forEach(function(c) {
if (c.id !== "jayjs-devtools-info") c.remove();
});
content.appendChild(rendered);
return;
}
}
}
if (info) info.style.display = "block";
};

JayJsDevtoolsRuntime.prototype.bindKeyboardShortcuts = function() {
var self = this;
document.addEventListener("keydown", function(e) {
if (e.shiftKey && e.altKey && e.key.toLowerCase() === "d") {
e.preventDefault();
self.toggle();
}
});
};

JayJsDevtoolsRuntime.prototype.destroy = function() {
this.panels.forEach(function(p) { p.destroy(); });
this.panels.clear();
if (this.container) this.container.remove();
delete window.__JAYJS_DEVTOOLS__;
delete window.__JAYJS_DEVTOOLS_CONFIG__;
};

if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', function() {
new JayJsDevtoolsRuntime(config);
});
} else {
new JayJsDevtoolsRuntime(config);
}
})();
`;
}

/**
 * Plugin Vite principal do Jay JS DevTools
 */
export function jayJsDevtools(options: JayJsDevtoolsOptions = {}): Plugin {
const resolvedOptions = resolveOptions(options);

if (!resolvedOptions.enabled) {
return {
name: "jayjs-devtools-disabled",
};
}

return {
name: "jayjs-devtools",
enforce: "pre",

configureServer(server: ViteDevServer) {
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
console.log("  - Inspector:", resolvedOptions.inspector ? "enabled" : "disabled");
console.log("  - State Panel:", resolvedOptions.statePanel ? "enabled" : "disabled");
console.log("  - Editor:", resolvedOptions.editor);
console.log("  - Activation Key:", resolvedOptions.activationKey);
},

transformIndexHtml() {
const configJson = JSON.stringify(resolvedOptions);

return [
{
tag: "script",
children: getInlineRuntimeScript(configJson),
injectTo: "body" as const,
},
];
},
};
}
