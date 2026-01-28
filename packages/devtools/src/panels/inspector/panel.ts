/**
 * InspectorPanel - Painel de inspeção visual para Jay JS DevTools
 *
 * Gerencia o overlay visual para highlight de componentes e
 * detecta hover/click para funcionalidade click-to-source.
 */

import type { DevtoolsPanel } from "../../runtime/devtools.js";
import type { ComponentMetadata, ResolvedDevtoolsOptions } from "../../plugin/types.js";
import { findInstrumentedElement, getInspectorMetadata, INSPECTOR_DATA_ATTRS } from "../../runtime/inspector.js";

/**
 * Opções do overlay de inspeção
 */
interface OverlayOptions {
	backgroundColor: string;
	borderColor: string;
	borderWidth: string;
	borderStyle: string;
	opacity: number;
}

/**
 * InspectorPanel implementa a funcionalidade de click-to-source
 * para componentes Jay JS.
 */
export class InspectorPanel implements DevtoolsPanel {
	readonly id = "inspector";
	readonly name = "🔍 Inspector";

	private overlay: HTMLElement | null = null;
	private tooltip: HTMLElement | null = null;
	private isActive = false;
	private elementMap = new WeakMap<HTMLElement, ComponentMetadata>();
	private config: ResolvedDevtoolsOptions;

	// Event handlers bound
	private boundHandleKeydown: (e: KeyboardEvent) => void;
	private boundHandleMouseover: (e: MouseEvent) => void;
	private boundHandleMouseout: (e: MouseEvent) => void;
	private boundHandleClick: (e: MouseEvent) => void;

	constructor(config: ResolvedDevtoolsOptions) {
		this.config = config;

		// Bind handlers para poder remover depois
		this.boundHandleKeydown = this.handleKeydown.bind(this);
		this.boundHandleMouseover = this.handleMouseover.bind(this);
		this.boundHandleMouseout = this.handleMouseout.bind(this);
		this.boundHandleClick = this.handleClick.bind(this);
	}

	/**
	 * Inicializa o painel
	 */
	init(): void {
		if (!this.config.inspector) {
			console.log("[Jay JS Inspector] Inspector desabilitado via config");
			return;
		}

		this.createOverlay();
		this.bindEvents();
		console.log("[Jay JS Inspector] Initialized - Press Shift+Alt+I to toggle");
	}

	/**
	 * Destrói o painel e limpa recursos
	 */
	destroy(): void {
		this.unbindEvents();
		this.overlay?.remove();
		this.overlay = null;
		this.tooltip = null;
		this.isActive = false;
		// Resetar cursor se estava em modo inspeção
		document.body.style.cursor = "";
	}

	/**
	 * Renderiza o conteúdo do painel no devtools
	 * Inspector usa overlay flutuante, então retorna info panel
	 */
	render(): HTMLElement | null {
		const container = document.createElement("div");
		container.className = "jayjs-inspector-panel";
		container.style.cssText = "padding: 12px; font-size: 12px;";

		const title = document.createElement("h3");
		title.textContent = "🔍 Click-to-Source Inspector";
		title.style.cssText = "margin: 0 0 12px 0; color: #41b883; font-size: 14px;";

		const status = document.createElement("div");
		status.className = "inspector-status";
		status.innerHTML = `
			<p style="margin: 0 0 8px 0; color: ${this.isActive ? "#41b883" : "#888"};">
				<strong>Status:</strong> ${this.isActive ? "✅ Ativo" : "⏸️ Inativo"}
			</p>
			<p style="margin: 0 0 8px 0; color: #ccc;">
				<strong>Atalho:</strong> <kbd style="background: #333; padding: 2px 6px; border-radius: 3px; font-size: 11px;">Shift+Alt+I</kbd>
			</p>
			<p style="margin: 0 0 8px 0; color: #ccc;">
				<strong>Ação:</strong> ${this.getActivationKeyDescription()}
			</p>
		`;

		const toggleBtn = document.createElement("button");
		toggleBtn.textContent = this.isActive ? "Desativar Inspector" : "Ativar Inspector";
		toggleBtn.style.cssText = `
			background: ${this.isActive ? "#e74c3c" : "#41b883"};
			color: white;
			border: none;
			padding: 8px 16px;
			border-radius: 4px;
			cursor: pointer;
			font-size: 12px;
			margin-top: 8px;
		`;
		toggleBtn.onclick = () => {
			this.toggle();
			// Re-render panel
			const devtools = (window as unknown as { __JAYJS_DEVTOOLS__?: { renderActivePanel?: () => void } }).__JAYJS_DEVTOOLS__;
			if (devtools?.renderActivePanel) {
				devtools.renderActivePanel();
			}
		};

		container.appendChild(title);
		container.appendChild(status);
		container.appendChild(toggleBtn);

		return container;
	}

	/**
	 * Registrar elemento com metadados (chamado pelo runtime)
	 */
	registerElement(element: HTMLElement, metadata: ComponentMetadata): void {
		this.elementMap.set(element, metadata);
	}

	/**
	 * Toggle modo inspeção
	 */
	toggle(): void {
		this.isActive = !this.isActive;
		document.body.style.cursor = this.isActive ? "crosshair" : "";

		if (!this.isActive) {
			this.hideOverlay();
		}

		console.log(`[Jay JS Inspector] ${this.isActive ? "Ativado" : "Desativado"}`);
	}

	/**
	 * Ativa o modo inspeção
	 */
	activate(): void {
		if (!this.isActive) {
			this.toggle();
		}
	}

	/**
	 * Desativa o modo inspeção
	 */
	deactivate(): void {
		if (this.isActive) {
			this.toggle();
		}
	}

	/**
	 * Verifica se o modo inspeção está ativo
	 */
	isInspecting(): boolean {
		return this.isActive;
	}

	/**
	 * Cria o overlay visual
	 */
	private createOverlay(): void {
		// Overlay principal
		this.overlay = document.createElement("div");
		this.overlay.id = "jayjs-inspector-overlay";

		const overlayStyles = this.config.overlayStyles as OverlayOptions;

		Object.assign(this.overlay.style, {
			position: "fixed",
			pointerEvents: "none",
			zIndex: "999999",
			display: "none",
			backgroundColor: overlayStyles.backgroundColor,
			border: `${overlayStyles.borderWidth} ${overlayStyles.borderStyle} ${overlayStyles.borderColor}`,
			opacity: String(overlayStyles.opacity),
			borderRadius: "4px",
			transition: "all 0.1s ease-out",
			boxSizing: "border-box",
		});

		// Tooltip
		this.tooltip = document.createElement("div");
		this.tooltip.className = "jayjs-inspector-tooltip";
		Object.assign(this.tooltip.style, {
			position: "absolute",
			bottom: "100%",
			left: "0",
			marginBottom: "4px",
			background: "#1e1e1e",
			color: "#fff",
			padding: "6px 10px",
			borderRadius: "4px",
			fontSize: "11px",
			fontFamily: "monospace",
			whiteSpace: "nowrap",
			boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
			border: "1px solid #333",
			zIndex: "1000000",
		});

		this.overlay.appendChild(this.tooltip);
		document.body.appendChild(this.overlay);
	}

	/**
	 * Bind de eventos
	 */
	private bindEvents(): void {
		document.addEventListener("keydown", this.boundHandleKeydown);
		document.addEventListener("mouseover", this.boundHandleMouseover, true);
		document.addEventListener("mouseout", this.boundHandleMouseout, true);
		document.addEventListener("click", this.boundHandleClick, true);
	}

	/**
	 * Unbind de eventos
	 */
	private unbindEvents(): void {
		document.removeEventListener("keydown", this.boundHandleKeydown);
		document.removeEventListener("mouseover", this.boundHandleMouseover, true);
		document.removeEventListener("mouseout", this.boundHandleMouseout, true);
		document.removeEventListener("click", this.boundHandleClick, true);
	}

	/**
	 * Handler de keydown
	 */
	private handleKeydown(e: KeyboardEvent): void {
		// Shift+Alt+I toggle inspeção
		if (e.shiftKey && e.altKey && e.key.toLowerCase() === "i") {
			e.preventDefault();
			this.toggle();
		}
	}

	/**
	 * Handler de mouseover
	 */
	private handleMouseover(e: MouseEvent): void {
		if (!this.isActive) return;

		const target = e.target as HTMLElement;
		if (!target || !(target instanceof Element)) return;

		// Ignorar overlay e tooltip
		if (target.id === "jayjs-inspector-overlay" || target.closest("#jayjs-inspector-overlay")) {
			return;
		}

		const metadata = this.findMetadata(target);
		if (metadata) {
			const instrumentedEl = findInstrumentedElement(target);
			if (instrumentedEl) {
				this.showOverlay(instrumentedEl as HTMLElement, metadata);
			}
		}
	}

	/**
	 * Handler de mouseout
	 */
	private handleMouseout(e: MouseEvent): void {
		if (!this.isActive) return;

		const relatedTarget = e.relatedTarget as HTMLElement;

		// Se saiu para fora de qualquer elemento instrumentado, esconder
		if (!relatedTarget || !this.findMetadata(relatedTarget)) {
			this.hideOverlay();
		}
	}

	/**
	 * Handler de click
	 */
	private handleClick(e: MouseEvent): void {
		if (!this.isActive) return;

		const target = e.target as HTMLElement;
		if (!target) return;

		const metadata = this.findMetadata(target);
		if (!metadata) return;

		// Verificar combinação de teclas
		const key = this.config.activationKey;
		const match =
			key === "click" ||
			(key === "shift+click" && e.shiftKey) ||
			(key === "ctrl+click" && e.ctrlKey) ||
			(key === "alt+click" && e.altKey);

		if (match) {
			e.preventDefault();
			e.stopPropagation();
			this.openInEditor(metadata);
		}
	}

	/**
	 * Encontra metadados de um elemento (subindo na árvore DOM)
	 */
	private findMetadata(el: Element | null): ComponentMetadata | null {
		if (!el) return null;

		// Primeiro, verificar se o elemento foi instrumentado via data-attributes
		const instrumentedEl = findInstrumentedElement(el as Element);
		if (instrumentedEl) {
			const inspectorMeta = getInspectorMetadata(instrumentedEl);
			if (inspectorMeta) {
				return {
					component: inspectorMeta.component,
					file: inspectorMeta.file,
					line: inspectorMeta.line,
					column: inspectorMeta.column,
					jsxElement: inspectorMeta.isJsx,
				};
			}
		}

		// Fallback: verificar no WeakMap (para elementos registrados via runtime)
		let current: HTMLElement | null = el as HTMLElement;
		while (current) {
			const meta = this.elementMap.get(current);
			if (meta) return meta;
			current = current.parentElement;
		}

		return null;
	}

	/**
	 * Mostra o overlay sobre um elemento
	 */
	private showOverlay(el: HTMLElement, meta: ComponentMetadata): void {
		if (!this.overlay || !this.tooltip) return;

		const rect = el.getBoundingClientRect();

		// Posicionar overlay
		this.overlay.style.display = "block";
		this.overlay.style.left = `${rect.left}px`;
		this.overlay.style.top = `${rect.top}px`;
		this.overlay.style.width = `${rect.width}px`;
		this.overlay.style.height = `${rect.height}px`;

		// Atualizar tooltip
		const fileName = meta.file.split("/").pop() || meta.file;
		const isJsxIndicator = meta.jsxElement ? " (JSX)" : "";
		this.tooltip.innerHTML = `
			<span style="color: #41b883; font-weight: bold;">&lt;${meta.component}&gt;</span>
			<span style="color: #888; margin-left: 8px;">${fileName}:${meta.line}</span>
			<span style="color: #666; font-size: 10px;">${isJsxIndicator}</span>
		`;

		// Ajustar posição do tooltip se estiver muito no topo
		if (rect.top < 40) {
			this.tooltip.style.bottom = "auto";
			this.tooltip.style.top = "100%";
			this.tooltip.style.marginTop = "4px";
			this.tooltip.style.marginBottom = "0";
		} else {
			this.tooltip.style.bottom = "100%";
			this.tooltip.style.top = "auto";
			this.tooltip.style.marginBottom = "4px";
			this.tooltip.style.marginTop = "0";
		}
	}

	/**
	 * Esconde o overlay
	 */
	private hideOverlay(): void {
		if (this.overlay) {
			this.overlay.style.display = "none";
		}
	}

	/**
	 * Abre o arquivo no editor
	 */
	private async openInEditor(meta: ComponentMetadata): Promise<void> {
		try {
			const url = new URL("/__jayjs-devtools/open-in-editor", window.location.origin);
			url.searchParams.set("file", meta.file);
			url.searchParams.set("line", String(meta.line));
			url.searchParams.set("column", String(meta.column));

			const response = await fetch(url.toString());

			if (response.ok) {
				console.log(`[Jay JS Inspector] Aberto: ${meta.file}:${meta.line}:${meta.column}`);
			} else {
				console.error("[Jay JS Inspector] Falha ao abrir no editor:", await response.text());
			}
		} catch (err) {
			console.error("[Jay JS Inspector] Erro ao comunicar com servidor:", err);
		}
	}

	/**
	 * Retorna descrição da tecla de ativação
	 */
	private getActivationKeyDescription(): string {
		switch (this.config.activationKey) {
			case "click":
				return "Clique para abrir no editor";
			case "shift+click":
				return "Shift + Clique para abrir no editor";
			case "ctrl+click":
				return "Ctrl + Clique para abrir no editor";
			case "alt+click":
				return "Alt + Clique para abrir no editor";
			default:
				return "Clique para abrir no editor";
		}
	}
}
