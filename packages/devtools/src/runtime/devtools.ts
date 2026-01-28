import type { ResolvedDevtoolsOptions } from "../plugin/types.js";

/**
 * Interface para um painel do devtools
 */
export interface DevtoolsPanel {
	/** ID único do painel */
	id: string;
	/** Nome de exibição do painel */
	name: string;
	/** Inicializa o painel */
	init(): void;
	/** Destrói o painel e limpa recursos */
	destroy(): void;
	/** Renderiza o conteúdo do painel */
	render(): HTMLElement | null;
}

/**
 * Classe principal de runtime do Jay JS DevTools
 * Gerencia os painéis e a UI do devtools no navegador
 */
export class JayJsDevtoolsRuntime {
	private config: ResolvedDevtoolsOptions;
	private panels: Map<string, DevtoolsPanel> = new Map();
	private container: HTMLElement | null = null;
	private isOpen = false;
	private activePanel: string | null = null;

	constructor(config: ResolvedDevtoolsOptions) {
		this.config = config;
		this.init();
	}

	/**
	 * Inicializa o devtools
	 */
	private init() {
		// Registrar no escopo global
		if (typeof window !== "undefined") {
			(window as any).__JAYJS_DEVTOOLS__ = this;
		}

		// Criar container UI
		this.createContainer();

		// Bind keyboard shortcuts
		this.bindKeyboardShortcuts();

		console.log("[Jay JS DevTools] Runtime initialized");
	}

	/**
	 * Registra um painel no devtools
	 */
	registerPanel(panel: DevtoolsPanel): void {
		if (this.panels.has(panel.id)) {
			console.warn(`[Jay JS DevTools] Panel with id "${panel.id}" already registered`);
			return;
		}

		this.panels.set(panel.id, panel);
		panel.init();

		// Se é o primeiro painel, define como ativo
		if (this.panels.size === 1) {
			this.activePanel = panel.id;
		}

		this.updatePanelTabs();
		console.log(`[Jay JS DevTools] Panel "${panel.name}" registered`);
	}

	/**
	 * Remove um painel do devtools
	 */
	unregisterPanel(id: string): void {
		const panel = this.panels.get(id);
		if (panel) {
			panel.destroy();
			this.panels.delete(id);
			this.updatePanelTabs();
		}
	}

	/**
	 * Obtém um painel por ID
	 */
	getPanel<T extends DevtoolsPanel>(id: string): T | undefined {
		return this.panels.get(id) as T | undefined;
	}

	/**
	 * Alterna a visibilidade do devtools
	 */
	toggle(): void {
		this.isOpen = !this.isOpen;
		if (this.container) {
			this.container.style.display = this.isOpen ? "flex" : "none";
			if (this.isOpen) {
				this.renderActivePanel();
			}
		}
	}

	/**
	 * Abre o devtools
	 */
	open(): void {
		if (!this.isOpen) {
			this.toggle();
		}
	}

	/**
	 * Fecha o devtools
	 */
	close(): void {
		if (this.isOpen) {
			this.toggle();
		}
	}

	/**
	 * Obtém a configuração do devtools
	 */
	getConfig(): ResolvedDevtoolsOptions {
		return this.config;
	}

	/**
	 * Verifica se o devtools está aberto
	 */
	isVisible(): boolean {
		return this.isOpen;
	}

	/**
	 * Cria o container base do devtools
	 */
	private createContainer(): void {
		this.container = document.createElement("div");
		this.container.id = "jayjs-devtools-container";
		this.container.style.cssText = `
			position: fixed;
			bottom: 0;
			right: 0;
			width: 420px;
			height: 320px;
			background: #1e1e1e;
			border: 1px solid #333;
			border-radius: 8px 0 0 0;
			z-index: 999998;
			display: none;
			flex-direction: column;
			font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
			color: #e0e0e0;
			font-size: 12px;
			box-shadow: -2px -2px 10px rgba(0, 0, 0, 0.3);
		`;

		// Header
		const header = document.createElement("div");
		header.id = "jayjs-devtools-header";
		header.style.cssText = `
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 8px 12px;
			background: #252525;
			border-bottom: 1px solid #333;
			border-radius: 8px 0 0 0;
		`;

		// Title
		const title = document.createElement("span");
		title.textContent = "🛠️ Jay JS DevTools";
		title.style.cssText = `
			font-weight: 600;
			font-size: 13px;
			color: #41b883;
		`;

		// Close button
		const closeBtn = document.createElement("button");
		closeBtn.textContent = "✕";
		closeBtn.style.cssText = `
			background: none;
			border: none;
			color: #888;
			cursor: pointer;
			font-size: 14px;
			padding: 2px 6px;
			border-radius: 4px;
		`;
		closeBtn.addEventListener("click", () => this.close());
		closeBtn.addEventListener("mouseenter", () => {
			closeBtn.style.background = "#333";
			closeBtn.style.color = "#fff";
		});
		closeBtn.addEventListener("mouseleave", () => {
			closeBtn.style.background = "none";
			closeBtn.style.color = "#888";
		});

		header.appendChild(title);
		header.appendChild(closeBtn);

		// Tabs container
		const tabs = document.createElement("div");
		tabs.id = "jayjs-devtools-tabs";
		tabs.style.cssText = `
			display: flex;
			background: #2a2a2a;
			border-bottom: 1px solid #333;
			padding: 0 8px;
		`;

		// Content area
		const content = document.createElement("div");
		content.id = "jayjs-devtools-content";
		content.style.cssText = `
			flex: 1;
			overflow: auto;
			padding: 12px;
		`;

		// Info message quando não há painéis
		const info = document.createElement("div");
		info.id = "jayjs-devtools-info";
		info.style.cssText = `
			color: #888;
			text-align: center;
			padding: 40px 20px;
		`;
		info.innerHTML = `
			<div style="font-size: 24px; margin-bottom: 8px;">🛠️</div>
			<div>Nenhum painel ativo</div>
			<div style="font-size: 11px; margin-top: 8px;">
				Painéis serão exibidos aqui quando registrados
			</div>
		`;
		content.appendChild(info);

		this.container.appendChild(header);
		this.container.appendChild(tabs);
		this.container.appendChild(content);
		document.body.appendChild(this.container);
	}

	/**
	 * Atualiza as abas dos painéis
	 */
	private updatePanelTabs(): void {
		const tabs = document.getElementById("jayjs-devtools-tabs");
		if (!tabs) return;

		tabs.innerHTML = "";

		this.panels.forEach((panel) => {
			const tab = document.createElement("button");
			tab.textContent = panel.name;
			tab.dataset.panelId = panel.id;
			tab.style.cssText = `
				background: ${panel.id === this.activePanel ? "#1e1e1e" : "transparent"};
				border: none;
				border-bottom: ${panel.id === this.activePanel ? "2px solid #41b883" : "2px solid transparent"};
				color: ${panel.id === this.activePanel ? "#fff" : "#888"};
				padding: 8px 12px;
				cursor: pointer;
				font-size: 11px;
				font-weight: 500;
			`;

			tab.addEventListener("click", () => {
				this.activePanel = panel.id;
				this.updatePanelTabs();
				this.renderActivePanel();
			});

			tabs.appendChild(tab);
		});
	}

	/**
	 * Renderiza o painel ativo
	 */
	private renderActivePanel(): void {
		const content = document.getElementById("jayjs-devtools-content");
		const info = document.getElementById("jayjs-devtools-info");
		if (!content) return;

		// Limpa conteúdo anterior (exceto info)
		Array.from(content.children).forEach((child) => {
			if (child.id !== "jayjs-devtools-info") {
				child.remove();
			}
		});

		if (this.activePanel) {
			const panel = this.panels.get(this.activePanel);
			if (panel) {
				const panelContent = panel.render();
				if (panelContent) {
					if (info) info.style.display = "none";
					content.appendChild(panelContent);
					return;
				}
			}
		}

		// Mostra info se não há painel ativo
		if (info) info.style.display = "block";
	}

	/**
	 * Configura atalhos de teclado
	 */
	private bindKeyboardShortcuts(): void {
		document.addEventListener("keydown", (e) => {
			// Shift + Alt + D - Toggle DevTools
			if (e.shiftKey && e.altKey && e.key.toLowerCase() === "d") {
				e.preventDefault();
				this.toggle();
			}
		});
	}

	/**
	 * Destrói o devtools e limpa recursos
	 */
	destroy(): void {
		this.panels.forEach((panel) => panel.destroy());
		this.panels.clear();
		this.container?.remove();

		if (typeof window !== "undefined") {
			delete (window as any).__JAYJS_DEVTOOLS__;
		}
	}
}

// Tipos globais para o window
declare global {
	interface Window {
		__JAYJS_DEVTOOLS__?: JayJsDevtoolsRuntime;
		__JAYJS_DEVTOOLS_CONFIG__?: ResolvedDevtoolsOptions;
	}
}
