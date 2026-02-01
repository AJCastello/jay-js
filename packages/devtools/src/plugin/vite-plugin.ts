import type { Plugin, ViteDevServer } from "vite";
import { exec } from "node:child_process";
import type { JayJsDevtoolsOptions, ResolvedDevtoolsOptions } from "./types.js";
import { DEFAULT_DEVTOOLS_OPTIONS } from "./types.js";
import { transformJsxSource, shouldTransformFile } from "../panels/inspector/transformer.js";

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
preventOpenEditor: options.preventOpenEditor ?? DEFAULT_DEVTOOLS_OPTIONS.preventOpenEditor,
onInspectorClick: options.onInspectorClick,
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
"code-insiders": "code-insiders",
"vscode-insiders": "code-insiders",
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

// ============================================================
// InspectorPanel - Click-to-Source Inspection
// ============================================================

function InspectorPanel(cfg) {
  this.id = 'inspector';
  this.name = '🔍 Inspector';
  this.config = cfg;
  this.overlay = null;
  this.tooltip = null;
  this.isActive = false;
}

InspectorPanel.prototype.init = function() {
  if (!this.config.inspector) return;
  this.createOverlay();
  this.bindEvents();
  console.log('[Jay JS Inspector] Ready - Press Shift+Alt+I to toggle');
};

InspectorPanel.prototype.destroy = function() {
  if (this.overlay) this.overlay.remove();
  this.overlay = null;
  this.tooltip = null;
  this.isActive = false;
  document.body.style.cursor = '';
};

InspectorPanel.prototype.render = function() {
  var self = this;
  var container = document.createElement('div');
  container.style.cssText = 'padding:12px;font-size:12px;';

  var title = document.createElement('h3');
  title.textContent = '🔍 Click-to-Source Inspector';
  title.style.cssText = 'margin:0 0 12px 0;color:#41b883;font-size:14px;';

  var status = document.createElement('div');
  status.innerHTML = '<p style="margin:0 0 8px 0;color:' + (this.isActive ? '#41b883' : '#888') + '"><strong>Status:</strong> ' + (this.isActive ? '✅ Ativo' : '⏸️ Inativo') + '</p>' +
    '<p style="margin:0 0 8px 0;color:#ccc"><strong>Atalho:</strong> <kbd style="background:#333;padding:2px 6px;border-radius:3px;font-size:11px">Shift+Alt+I</kbd></p>' +
    '<p style="margin:0 0 8px 0;color:#ccc"><strong>Ação:</strong> ' + this.config.activationKey + '</p>';

  var btn = document.createElement('button');
  btn.textContent = this.isActive ? 'Desativar Inspector' : 'Ativar Inspector';
  btn.style.cssText = 'background:' + (this.isActive ? '#e74c3c' : '#41b883') + ';color:white;border:none;padding:8px 16px;border-radius:4px;cursor:pointer;font-size:12px;margin-top:8px';
  btn.onclick = function() {
    self.toggle();
    var devtools = window.__JAYJS_DEVTOOLS__;
    if (devtools && devtools.renderActivePanel) devtools.renderActivePanel();
  };

  container.appendChild(title);
  container.appendChild(status);
  container.appendChild(btn);
  return container;
};

InspectorPanel.prototype.toggle = function() {
  this.isActive = !this.isActive;
  document.body.style.cursor = this.isActive ? 'crosshair' : '';
  if (!this.isActive) this.hideOverlay();
  console.log('[Jay JS Inspector] ' + (this.isActive ? 'Ativado' : 'Desativado'));
};

InspectorPanel.prototype.createOverlay = function() {
  var styles = this.config.overlayStyles || {};

  this.overlay = document.createElement('div');
  this.overlay.id = 'jayjs-inspector-overlay';
  this.overlay.style.cssText = 'position:fixed;pointer-events:none;z-index:999999;display:none;' +
    'background:' + (styles.backgroundColor || 'rgba(65,184,131,0.2)') + ';' +
    'border:' + (styles.borderWidth || '2px') + ' ' + (styles.borderStyle || 'solid') + ' ' + (styles.borderColor || '#41b883') + ';' +
    'border-radius:4px;transition:all 0.1s ease-out;box-sizing:border-box;';

  this.tooltip = document.createElement('div');
  this.tooltip.className = 'jayjs-inspector-tooltip';
  this.tooltip.style.cssText = 'position:absolute;top:-32px;left:0;background:#1e1e1e;color:#fff;padding:4px 10px;border-radius:4px;font-size:11px;font-family:monospace;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.4);pointer-events:none;';

  this.overlay.appendChild(this.tooltip);
  document.body.appendChild(this.overlay);
};

InspectorPanel.prototype.bindEvents = function() {
  var self = this;

  document.addEventListener('keydown', function(e) {
    if (e.shiftKey && e.altKey && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      self.toggle();
    }
  });

  document.addEventListener('mouseover', function(e) {
    if (!self.isActive) return;
    var target = e.target;
    var meta = self.findMetadata(target);
    if (meta) self.showOverlay(target, meta);
  });

  document.addEventListener('mouseout', function() {
    if (self.isActive) self.hideOverlay();
  });

  document.addEventListener('click', function(e) {
    if (!self.isActive) return;
    var target = e.target;
    var meta = self.findMetadata(target);
    if (!meta) return;

    var key = self.config.activationKey || 'shift+click';
    var match = key === 'click' ||
      (key === 'shift+click' && e.shiftKey) ||
      (key === 'ctrl+click' && e.ctrlKey) ||
      (key === 'alt+click' && e.altKey);

    if (match) {
      e.preventDefault();
      e.stopPropagation();
      self.openInEditor(meta);
    }
  }, true);
};

InspectorPanel.prototype.findMetadata = function(el) {
  while (el && el !== document.body) {
    if (el.dataset && el.dataset.jayjsComponent) {
      return {
        component: el.dataset.jayjsComponent,
        file: el.dataset.jayjsFile,
        line: parseInt(el.dataset.jayjsLine, 10),
        column: parseInt(el.dataset.jayjsColumn, 10),
        isJsx: el.dataset.jayjsJsx === 'true'
      };
    }
    el = el.parentElement;
  }
  return null;
};

InspectorPanel.prototype.showOverlay = function(el, meta) {
  if (!this.overlay) return;
  var rect = el.getBoundingClientRect();

  this.overlay.style.display = 'block';
  this.overlay.style.left = rect.left + 'px';
  this.overlay.style.top = rect.top + 'px';
  this.overlay.style.width = rect.width + 'px';
  this.overlay.style.height = rect.height + 'px';

  var fileName = (meta.file || '').split('/').pop() || meta.file;
  this.tooltip.innerHTML = '<span style="color:#41b883;font-weight:bold">&lt;' + meta.component + '&gt;</span> ' +
    '<span style="color:#888">' + fileName + ':' + meta.line + '</span>' +
    (meta.isJsx ? ' <span style="color:#61dafb;font-size:9px">JSX</span>' : '');

  // Reposition tooltip if too close to top
  if (rect.top < 40) {
    this.tooltip.style.top = 'auto';
    this.tooltip.style.bottom = '-32px';
  } else {
    this.tooltip.style.top = '-32px';
    this.tooltip.style.bottom = 'auto';
  }
};

InspectorPanel.prototype.hideOverlay = function() {
  if (this.overlay) this.overlay.style.display = 'none';
};

InspectorPanel.prototype.openInEditor = function(meta) {
  var self = this;
  var shouldOpenEditor = !this.config.preventOpenEditor;

  // Se há um callback onInspectorClick configurado, notificar via servidor
  if (this.config.hasInspectorClickCallback) {
    fetch('/__jayjs-devtools/inspector-click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        component: meta.component,
        file: meta.file,
        line: meta.line,
        column: meta.column,
        isJsx: meta.isJsx
      })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      // Se o callback retornou true, bloquear abertura no editor
      if (data.preventOpen) return;
      // Abrir no editor se permitido
      if (shouldOpenEditor) {
        self.doOpenInEditor(meta);
      }
    })
    .catch(function(err) {
      console.error('[Jay JS Inspector] Callback error:', err);
      // Em caso de erro, abrir no editor normalmente se permitido
      if (shouldOpenEditor) {
        self.doOpenInEditor(meta);
      }
    });
  } else if (shouldOpenEditor) {
    // Sem callback, abrir diretamente no editor
    this.doOpenInEditor(meta);
  }
};

InspectorPanel.prototype.doOpenInEditor = function(meta) {
  fetch('/__jayjs-devtools/open-in-editor?file=' + encodeURIComponent(meta.file) +
    '&line=' + meta.line + '&column=' + meta.column)
    .catch(function(err) {
      console.error('[Jay JS Inspector] Failed to open in editor:', err);
    });
};

// ============================================================
// Initialize Runtime and Inspector
// ============================================================

if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', function() {
var devtools = new JayJsDevtoolsRuntime(config);
if (config.inspector) {
  devtools.registerPanel(new InspectorPanel(config));
}
});
} else {
var devtools = new JayJsDevtoolsRuntime(config);
if (config.inspector) {
  devtools.registerPanel(new InspectorPanel(config));
}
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

// Endpoint para processar o callback onInspectorClick
server.middlewares.use("/__jayjs-devtools/inspector-click", (req, res) => {
if (req.method !== "POST") {
res.writeHead(405, { "Content-Type": "application/json" });
res.end(JSON.stringify({ error: "Method not allowed" }));
return;
}

let body = "";
req.on("data", (chunk) => {
body += chunk.toString();
});

req.on("end", () => {
try {
const data = JSON.parse(body);
let preventOpen = false;

if (resolvedOptions.onInspectorClick) {
const result = resolvedOptions.onInspectorClick({
component: data.component,
file: data.file,
line: data.line,
column: data.column,
isJsx: data.isJsx,
});
// Se o callback retornar true, bloquear abertura no editor
preventOpen = result === true;
}

res.writeHead(200, { "Content-Type": "application/json" });
res.end(JSON.stringify({ success: true, preventOpen }));
} catch (error) {
res.writeHead(400, { "Content-Type": "application/json" });
res.end(JSON.stringify({ error: "Invalid JSON body" }));
}
});
});

console.log("[Jay JS DevTools] Plugin initialized");
console.log("  - Inspector:", resolvedOptions.inspector ? "enabled" : "disabled");
console.log("  - State Panel:", resolvedOptions.statePanel ? "enabled" : "disabled");
console.log("  - Editor:", resolvedOptions.editor);
console.log("  - Activation Key:", resolvedOptions.activationKey);
},

transform(code: string, id: string) {
  // === Inspector Transform ===
  if (resolvedOptions.inspector && shouldTransformFile(id)) {
    const inspectorResult = transformJsxSource(code, id, {
      detectJsx: true,
      detectFactoryFunctions: true,
      detectCustomComponents: true,
    });

    if (inspectorResult.code) {
      return {
        code: inspectorResult.code,
        map: inspectorResult.map,
      } as { code: string; map: null };
    }
  }

  return null;
},

transformIndexHtml() {
// Criar config para o runtime (sem a função, apenas flag indicando que existe)
const runtimeConfig = {
...resolvedOptions,
hasInspectorClickCallback: !!resolvedOptions.onInspectorClick,
onInspectorClick: undefined, // Não enviar a função para o client
};
const configJson = JSON.stringify(runtimeConfig);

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
