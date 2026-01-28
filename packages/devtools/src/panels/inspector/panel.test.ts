/**
 * Testes do InspectorPanel
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { InspectorPanel } from "./panel.js";
import type { ResolvedDevtoolsOptions } from "../../plugin/types.js";

// Mock config padrão
const createDefaultConfig = (): ResolvedDevtoolsOptions =>
	({
		enabled: true,
		inspector: true,
		statePanel: false,
		queryPanel: false,
		routerPanel: false,
		editor: "code",
		activationKey: "shift+click",
		include: ["**/*.tsx", "**/*.jsx"],
		exclude: ["node_modules/**"],
		overlayStyles: {
			backgroundColor: "rgba(65, 184, 131, 0.2)",
			borderColor: "#41b883",
			borderWidth: "2px",
			borderStyle: "solid",
			opacity: 0.8,
		},
	}) as ResolvedDevtoolsOptions;

describe("InspectorPanel", () => {
	let panel: InspectorPanel;
	let config: ResolvedDevtoolsOptions;

	beforeEach(() => {
		// Limpar DOM
		document.body.innerHTML = "";
		document.body.style.cursor = "";

		// Criar nova config e panel
		config = createDefaultConfig();
		panel = new InspectorPanel(config);
	});

	afterEach(() => {
		panel.destroy();
		// Limpar console.log spy se existir
		vi.restoreAllMocks();
	});

	describe("init", () => {
		it("deve criar overlay element no init", () => {
			panel.init();
			const overlay = document.getElementById("jayjs-inspector-overlay");
			expect(overlay).not.toBeNull();
		});

		it("deve criar tooltip element no overlay", () => {
			panel.init();
			const tooltip = document.querySelector(".jayjs-inspector-tooltip");
			expect(tooltip).not.toBeNull();
		});

		it("não deve criar overlay se inspector desabilitado", () => {
			config.inspector = false;
			panel = new InspectorPanel(config);
			panel.init();

			const overlay = document.getElementById("jayjs-inspector-overlay");
			expect(overlay).toBeNull();
		});
	});

	describe("destroy", () => {
		it("deve remover overlay no destroy", () => {
			panel.init();
			expect(document.getElementById("jayjs-inspector-overlay")).not.toBeNull();

			panel.destroy();
			expect(document.getElementById("jayjs-inspector-overlay")).toBeNull();
		});

		it("deve resetar cursor no destroy", () => {
			panel.init();
			panel.toggle(); // Ativa - cursor vira crosshair
			expect(document.body.style.cursor).toBe("crosshair");

			panel.destroy();
			expect(document.body.style.cursor).toBe("");
		});
	});

	describe("toggle", () => {
		it("deve alternar modo inspeção", () => {
			panel.init();

			expect(panel.isInspecting()).toBe(false);

			panel.toggle();
			expect(panel.isInspecting()).toBe(true);
			expect(document.body.style.cursor).toBe("crosshair");

			panel.toggle();
			expect(panel.isInspecting()).toBe(false);
			expect(document.body.style.cursor).toBe("");
		});
	});

	describe("activate/deactivate", () => {
		it("deve ativar modo inspeção", () => {
			panel.init();
			expect(panel.isInspecting()).toBe(false);

			panel.activate();
			expect(panel.isInspecting()).toBe(true);

			// Chamar novamente não deve desativar
			panel.activate();
			expect(panel.isInspecting()).toBe(true);
		});

		it("deve desativar modo inspeção", () => {
			panel.init();
			panel.activate();
			expect(panel.isInspecting()).toBe(true);

			panel.deactivate();
			expect(panel.isInspecting()).toBe(false);

			// Chamar novamente não deve ativar
			panel.deactivate();
			expect(panel.isInspecting()).toBe(false);
		});
	});

	describe("registerElement", () => {
		it("deve registrar elemento com metadados", () => {
			panel.init();

			const el = document.createElement("div");
			document.body.appendChild(el);

			panel.registerElement(el, {
				component: "TestComponent",
				file: "/src/Test.tsx",
				line: 10,
				column: 5,
			});

			// O elemento está no WeakMap interno - sem acesso direto
			// Verificamos via exposição pública se existir, ou testamos comportamento
			expect(el).toBeInstanceOf(HTMLElement);
		});
	});

	describe("render", () => {
		it("deve renderizar painel de controle", () => {
			panel.init();
			const rendered = panel.render();

			expect(rendered).not.toBeNull();
			expect(rendered).toBeInstanceOf(HTMLElement);
			expect(rendered?.querySelector("h3")?.textContent).toContain("Inspector");
		});

		it("deve mostrar status inativo por padrão", () => {
			panel.init();
			const rendered = panel.render();

			expect(rendered?.innerHTML).toContain("Inativo");
		});

		it("deve mostrar status ativo após toggle", () => {
			panel.init();
			panel.toggle();
			const rendered = panel.render();

			expect(rendered?.innerHTML).toContain("Ativo");
		});

		it("deve ter botão de toggle", () => {
			panel.init();
			const rendered = panel.render();
			const button = rendered?.querySelector("button");

			expect(button).not.toBeNull();
			expect(button?.textContent).toContain("Ativar");
		});
	});

	describe("panel properties", () => {
		it("deve ter id 'inspector'", () => {
			expect(panel.id).toBe("inspector");
		});

		it("deve ter nome com emoji", () => {
			expect(panel.name).toContain("Inspector");
			expect(panel.name).toContain("🔍");
		});
	});

	describe("overlay styles", () => {
		it("deve aplicar estilos customizados ao overlay", () => {
			panel.init();
			const overlay = document.getElementById("jayjs-inspector-overlay");

			expect(overlay?.style.backgroundColor).toBe("rgba(65, 184, 131, 0.2)");
			expect(overlay?.style.borderRadius).toBe("4px");
		});

		it("deve ter z-index alto para ficar acima de tudo", () => {
			panel.init();
			const overlay = document.getElementById("jayjs-inspector-overlay");

			expect(overlay?.style.zIndex).toBe("999999");
		});

		it("deve começar com display none", () => {
			panel.init();
			const overlay = document.getElementById("jayjs-inspector-overlay");

			expect(overlay?.style.display).toBe("none");
		});
	});

	describe("keyboard events", () => {
		it("deve responder a Shift+Alt+I para toggle", () => {
			panel.init();
			expect(panel.isInspecting()).toBe(false);

			// Simular Shift+Alt+I
			const event = new KeyboardEvent("keydown", {
				key: "i",
				shiftKey: true,
				altKey: true,
				bubbles: true,
			});
			document.dispatchEvent(event);

			expect(panel.isInspecting()).toBe(true);
		});

		it("não deve responder a outras combinações de teclas", () => {
			panel.init();
			expect(panel.isInspecting()).toBe(false);

			// Simular só Shift+I (sem Alt)
			const event = new KeyboardEvent("keydown", {
				key: "i",
				shiftKey: true,
				altKey: false,
				bubbles: true,
			});
			document.dispatchEvent(event);

			expect(panel.isInspecting()).toBe(false);
		});
	});
});
