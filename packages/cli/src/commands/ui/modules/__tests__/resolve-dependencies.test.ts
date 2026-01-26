import { describe, expect, it } from "vitest";
import {
	resolveDependencies,
	formatDependencyTree,
	getResolutionStats,
	type ResolutionOptions,
} from "../resolve-dependencies";
import { componentRegistry } from "../../manifests/components";

describe("Dependency Resolution System", () => {
	describe("resolveDependencies", () => {
		it("deve resolver componente simples sem dependências", () => {
			const result = resolveDependencies(["button"]);

			expect(result.components).toContain("button");
			expect(result.components).toHaveLength(1);
			expect(result.utils).toContain("cn");
			expect(result.npm).toContain("clsx");
			expect(result.npm).toContain("tailwind-merge");
		});

		it("deve resolver componente composto com sub-componentes", () => {
			const result = resolveDependencies(["card"]);

			// Card + 5 sub-componentes
			expect(result.components).toContain("card");
			expect(result.components).toContain("card-title");
			expect(result.components).toContain("card-body");
			expect(result.components).toContain("card-actions");
			expect(result.components).toContain("card-description");
			expect(result.components).toContain("card-figure");
			expect(result.components).toHaveLength(6);
		});

		it("deve resolver componente com handler", () => {
			const result = resolveDependencies(["modal"]);

			expect(result.components).toContain("modal");
			expect(result.components).toContain("modal-box");
			expect(result.components).toContain("modal-backdrop");
			expect(result.handlers).toHaveLength(1);
			expect(result.handlers[0].name).toBe("handle-modal");
			expect(result.handlers[0].prompt).toBe(true);
		});

		it("deve evitar duplicatas ao resolver múltiplos componentes", () => {
			const result = resolveDependencies(["button", "checkbox", "radio"]);

			// Todos os componentes usam cn
			const cnCount = result.utils.filter((u) => u === "cn").length;
			expect(cnCount).toBe(1);

			// Todos usam clsx e tailwind-merge
			const clsxCount = result.npm.filter((p) => p === "clsx").length;
			expect(clsxCount).toBe(1);
		});

		it("deve ordenar componentes topologicamente", () => {
			const result = resolveDependencies(["modal"]);

			// Sub-componentes devem vir antes do componente principal
			const modalIndex = result.components.indexOf("modal");
			const modalBoxIndex = result.components.indexOf("modal-box");
			const modalBackdropIndex = result.components.indexOf("modal-backdrop");

			expect(modalBoxIndex).toBeLessThan(modalIndex);
			expect(modalBackdropIndex).toBeLessThan(modalIndex);
		});

		it("deve pular handlers quando componentsOnly=true", () => {
			const result = resolveDependencies(["modal"], {
				componentsOnly: true,
			});

			expect(result.components).toContain("modal");
			expect(result.handlers).toHaveLength(0);
			expect(result.utils).toHaveLength(0);
			expect(result.npm).toHaveLength(0);
		});

		it("deve lançar erro para componente inexistente", () => {
			expect(() => {
				resolveDependencies(["componente-inexistente"]);
			}).toThrow();
		});

		it("deve resolver todos os handlers auxiliares", () => {
			const modalResult = resolveDependencies(["modal"]);
			const drawerResult = resolveDependencies(["drawer"]);
			const toastResult = resolveDependencies(["toast"]);

			expect(modalResult.handlers[0].name).toBe("handle-modal");
			expect(drawerResult.handlers[0].name).toBe("handle-drawer");
			expect(toastResult.handlers[0].name).toBe("handle-toast");
		});
	});

	describe("formatDependencyTree", () => {
		it("deve formatar árvore de dependências", () => {
			const result = resolveDependencies(["button"]);
			const tree = formatDependencyTree(result.tree);

			expect(tree).toBeInstanceOf(Array);
			expect(tree.length).toBeGreaterThan(0);
			expect(tree.some((line) => line.includes("button"))).toBe(true);
		});

		it("deve formatar árvore com sub-componentes", () => {
			const result = resolveDependencies(["modal"]);
			const tree = formatDependencyTree(result.tree);

			expect(tree.some((line) => line.includes("modal-box"))).toBe(true);
			expect(tree.some((line) => line.includes("handle-modal"))).toBe(true);
		});
	});

	describe("getResolutionStats", () => {
		it("deve retornar estatísticas corretas para componente simples", () => {
			const result = resolveDependencies(["button"]);
			const stats = getResolutionStats(result);

			expect(stats.totalComponents).toBe(1);
			expect(stats.totalHandlers).toBe(0);
			expect(stats.totalUtils).toBeGreaterThan(0);
			expect(stats.totalNpm).toBeGreaterThan(0);
			expect(stats.promptHandlers).toBe(0);
		});

		it("deve retornar estatísticas corretas para componente com handler", () => {
			const result = resolveDependencies(["modal"]);
			const stats = getResolutionStats(result);

			expect(stats.totalComponents).toBe(3); // modal + modal-box + modal-backdrop
			expect(stats.totalHandlers).toBe(1);
			expect(stats.promptHandlers).toBe(1);
		});

		it("deve retornar estatísticas corretas para múltiplos componentes", () => {
			const result = resolveDependencies(["button", "modal", "card"]);
			const stats = getResolutionStats(result);

			// button (1) + modal (3) + card (6) = 10 componentes
			expect(stats.totalComponents).toBe(10);
			expect(stats.totalHandlers).toBe(1); // apenas modal
		});
	});

	describe("Edge Cases", () => {
		it("deve resolver componente com muitos sub-componentes (card)", () => {
			const result = resolveDependencies(["card"]);

			expect(result.components).toHaveLength(6);
			expect(result.handlers).toHaveLength(0);
		});

		it("deve resolver componentes da mesma categoria", () => {
			const result = resolveDependencies(["button", "checkbox", "radio"]);

			expect(result.components).toHaveLength(3);
			// Todos são form components, sem dependências entre si
		});

		it("deve resolver timeline com múltiplos sub-componentes", () => {
			const result = resolveDependencies(["timeline"]);

			expect(result.components).toContain("timeline");
			expect(result.components).toContain("timeline-item");
			expect(result.components).toContain("timeline-items");
			expect(result.components).toHaveLength(3);
		});

		it("deve funcionar com array vazio", () => {
			const result = resolveDependencies([]);

			expect(result.components).toHaveLength(0);
			expect(result.handlers).toHaveLength(0);
			expect(result.utils).toHaveLength(0);
			expect(result.npm).toHaveLength(0);
		});
	});

	describe("Integration with Component Registry", () => {
		it("deve usar o registry real por padrão", () => {
			const result = resolveDependencies(["alert"]);

			expect(result.components).toContain("alert");
			expect(componentRegistry.components.alert).toBeDefined();
		});

		it("deve aceitar registry customizado", () => {
			const customRegistry = {
				version: "1.0.0",
				lastUpdated: new Date().toISOString(),
				components: {
					"test-component": {
						name: "test-component",
						description: "Test",
						category: "layout" as const,
						type: "primary" as const,
						dependencies: {
							utils: ["cn"],
							npm: ["test-pkg"],
						},
						files: {
							component: "test/test.tsx",
							types: "test/test.types.ts",
							index: "test/index.ts",
						},
						version: "1.0.0",
					},
				},
			};

			const result = resolveDependencies(["test-component"], {
				registry: customRegistry,
			});

			expect(result.components).toContain("test-component");
			expect(result.npm).toContain("test-pkg");
		});
	});
});
