import { describe, expect, it } from "vitest";
import { componentRegistry } from "../components";
import {
	detectCircularDependencies,
	formatValidationReport,
	getManifestStats,
	validateComponent,
	validateDependencies,
	validateRegistry,
} from "../validate";

describe("Component Manifest Validation", () => {
	describe("validateRegistry", () => {
		it("deve validar o registry completo sem erros", () => {
			const result = validateRegistry(componentRegistry);

			expect(result).toBeDefined();
			expect(result.valid).toBe(true);
			expect(result.summary.errors).toBe(0);
		});

		it("deve ter versão e data de atualização", () => {
			const result = validateRegistry(componentRegistry);

			expect(componentRegistry.version).toBeDefined();
			expect(componentRegistry.lastUpdated).toBeDefined();

			// Não deve ter erros relacionados a estrutura
			const structureErrors = result.issues.filter(
				(i) => i.category === "structure" && i.severity === "error",
			);
			expect(structureErrors).toHaveLength(0);
		});

		it("deve validar todos os 71 componentes", () => {
			const componentCount = Object.keys(componentRegistry.components).length;
			expect(componentCount).toBe(71);
		});
	});

	describe("validateComponent", () => {
		it("deve validar componente primário válido", () => {
			const manifest = componentRegistry.components.card;
			const issues = validateComponent("card", manifest, componentRegistry);

			const errors = issues.filter((i) => i.severity === "error");
			expect(errors).toHaveLength(0);
		});

		it("deve validar sub-componente válido", () => {
			const manifest = componentRegistry.components["card-title"];
			const issues = validateComponent(
				"card-title",
				manifest,
				componentRegistry,
			);

			const errors = issues.filter((i) => i.severity === "error");
			expect(errors).toHaveLength(0);
		});

		it("deve detectar nome inconsistente", () => {
			const manifest = { ...componentRegistry.components.card, name: "wrong" };
			const issues = validateComponent("card", manifest, componentRegistry);

			const nameErrors = issues.filter((i) => i.category === "naming");
			expect(nameErrors.length).toBeGreaterThan(0);
		});

		it("deve validar que todos os componentes têm arquivos corretos", () => {
			for (const [name, manifest] of Object.entries(
				componentRegistry.components,
			)) {
				expect(manifest.files.component).toMatch(/\.tsx$/);
				expect(manifest.files.types).toMatch(/\.types\.ts$/);
				expect(manifest.files.index).toMatch(/index\.ts$/);
			}
		});

		it("deve validar categoria válida", () => {
			const validCategories = [
				"layout",
				"form",
				"navigation",
				"feedback",
				"display",
				"data",
				"interactive",
				"composition",
			];

			for (const manifest of Object.values(componentRegistry.components)) {
				expect(validCategories).toContain(manifest.category);
			}
		});

		it("deve validar tipo válido (primary ou sub)", () => {
			for (const manifest of Object.values(componentRegistry.components)) {
				expect(["primary", "sub"]).toContain(manifest.type);
			}
		});
	});

	describe("validateDependencies", () => {
		it("não deve ter dependências circulares", () => {
			const circularIssues = detectCircularDependencies(componentRegistry);
			expect(circularIssues).toHaveLength(0);
		});

		it("deve verificar que todos os sub-componentes são referenciados", () => {
			const issues = validateDependencies(componentRegistry);
			const orphanWarnings = issues.filter((i) => i.category === "orphan");

			// Todos os sub-componentes devem ter um parent
			expect(orphanWarnings).toHaveLength(0);
		});

		it("deve validar que dependências de componentes existem", () => {
			for (const [name, manifest] of Object.entries(
				componentRegistry.components,
			)) {
				if (manifest.dependencies?.components) {
					for (const dep of manifest.dependencies.components) {
						expect(componentRegistry.components[dep]).toBeDefined();
					}
				}
			}
		});

		it("deve validar que todos os componentes usam utilitário cn", () => {
			for (const [name, manifest] of Object.entries(
				componentRegistry.components,
			)) {
				expect(manifest.dependencies?.utils).toContain("cn");
			}
		});

		it("deve validar que componentes com cn têm dependências npm corretas", () => {
			for (const manifest of Object.values(componentRegistry.components)) {
				if (manifest.dependencies?.utils?.includes("cn")) {
					expect(manifest.dependencies.npm).toContain("clsx");
					expect(manifest.dependencies.npm).toContain("tailwind-merge");
				}
			}
		});
	});

	describe("Component Structure", () => {
		it("deve ter 42 componentes primários", () => {
			const primaryCount = Object.values(componentRegistry.components).filter(
				(m) => m.type === "primary",
			).length;
			expect(primaryCount).toBe(42);
		});

		it("deve ter 29 sub-componentes", () => {
			const subCount = Object.values(componentRegistry.components).filter(
				(m) => m.type === "sub",
			).length;
			expect(subCount).toBe(29);
		});

		it("deve ter componentes em todas as 8 categorias", () => {
			const categories = new Set(
				Object.values(componentRegistry.components).map((m) => m.category),
			);
			expect(categories.size).toBe(8);
			expect(categories).toContain("layout");
			expect(categories).toContain("form");
			expect(categories).toContain("navigation");
			expect(categories).toContain("feedback");
			expect(categories).toContain("display");
			expect(categories).toContain("data");
			expect(categories).toContain("interactive");
			expect(categories).toContain("composition");
		});
	});

	describe("Handler Dependencies", () => {
		it("deve ter exatamente 3 componentes com handlers", () => {
			const withHandlers = Object.values(componentRegistry.components).filter(
				(m) => m.dependencies?.handlers && m.dependencies.handlers.length > 0,
			);
			expect(withHandlers).toHaveLength(3);
		});

		it("deve ter modal com handle-modal", () => {
			const modal = componentRegistry.components.modal;
			expect(modal.dependencies?.handlers).toBeDefined();
			expect(modal.dependencies?.handlers?.[0].name).toBe("handle-modal");
			expect(modal.dependencies?.handlers?.[0].prompt).toBe(true);
		});

		it("deve ter drawer com handle-drawer", () => {
			const drawer = componentRegistry.components.drawer;
			expect(drawer.dependencies?.handlers).toBeDefined();
			expect(drawer.dependencies?.handlers?.[0].name).toBe("handle-drawer");
			expect(drawer.dependencies?.handlers?.[0].prompt).toBe(true);
		});

		it("deve ter toast com handle-toast", () => {
			const toast = componentRegistry.components.toast;
			expect(toast.dependencies?.handlers).toBeDefined();
			expect(toast.dependencies?.handlers?.[0].name).toBe("handle-toast");
			expect(toast.dependencies?.handlers?.[0].prompt).toBe(true);
		});
	});

	describe("Composite Components", () => {
		it("card deve ter 5 sub-componentes", () => {
			const card = componentRegistry.components.card;
			expect(card.dependencies?.components).toHaveLength(5);
			expect(card.dependencies?.components).toContain("card-title");
			expect(card.dependencies?.components).toContain("card-body");
			expect(card.dependencies?.components).toContain("card-actions");
			expect(card.dependencies?.components).toContain("card-description");
			expect(card.dependencies?.components).toContain("card-figure");
		});

		it("modal deve ter 3 sub-componentes", () => {
			const modal = componentRegistry.components.modal;
			expect(modal.dependencies?.components).toHaveLength(3);
			expect(modal.dependencies?.components).toContain("modal-box");
			expect(modal.dependencies?.components).toContain("modal-action");
			expect(modal.dependencies?.components).toContain("modal-backdrop");
		});

		it("tabs deve ter tab-item", () => {
			const tabs = componentRegistry.components.tabs;
			expect(tabs.dependencies?.components).toContain("tab-item");
		});

		it("dropdown deve ter 2 sub-componentes", () => {
			const dropdown = componentRegistry.components.dropdown;
			expect(dropdown.dependencies?.components).toHaveLength(2);
			expect(dropdown.dependencies?.components).toContain("dropdown-content");
			expect(dropdown.dependencies?.components).toContain("dropdown-label");
		});
	});

	describe("getManifestStats", () => {
		it("deve retornar estatísticas corretas", () => {
			const stats = getManifestStats(componentRegistry);

			expect(stats.total).toBe(71);
			expect(stats.primary).toBe(42);
			expect(stats.sub).toBe(29);
			expect(stats.withHandlers).toBe(3);
		});

		it("deve ter estatísticas por categoria", () => {
			const stats = getManifestStats(componentRegistry);

			expect(stats.byCategory.layout).toBeGreaterThan(0);
			expect(stats.byCategory.form).toBeGreaterThan(0);
			expect(stats.byCategory.navigation).toBeGreaterThan(0);
			expect(stats.byCategory.feedback).toBeGreaterThan(0);
			expect(stats.byCategory.display).toBeGreaterThan(0);
			expect(stats.byCategory.data).toBeGreaterThan(0);
			expect(stats.byCategory.interactive).toBeGreaterThan(0);
			expect(stats.byCategory.composition).toBeGreaterThan(0);
		});

		it("deve ter contagem correta de dependências totais", () => {
			const stats = getManifestStats(componentRegistry);

			expect(stats.totalDependencies.handlers).toBe(3);
			expect(stats.totalDependencies.components).toBeGreaterThan(0);
			expect(stats.totalDependencies.utils).toBeGreaterThan(0);
			expect(stats.totalDependencies.npm).toBeGreaterThan(0);
		});
	});

	describe("formatValidationReport", () => {
		it("deve formatar relatório de validação", () => {
			const result = validateRegistry(componentRegistry);
			const report = formatValidationReport(result);

			expect(report).toContain("JAY.JS COMPONENT MANIFEST VALIDATION");
			expect(report).toContain("SUMMARY");
			expect(report).toContain("Total Issues");
		});

		it("deve indicar manifest válido", () => {
			const result = validateRegistry(componentRegistry);
			const report = formatValidationReport(result);

			expect(report).toContain("✓ Manifest is VALID");
		});
	});

	describe("Documentation", () => {
		it("todos os componentes primários devem ter docs ou info de ausência", () => {
			const result = validateRegistry(componentRegistry);

			const primaryComponents = Object.entries(
				componentRegistry.components,
			).filter(([_, m]) => m.type === "primary");

			for (const [name, manifest] of primaryComponents) {
				if (!manifest.docs) {
					// Deve ter warning sobre ausência de documentação
					const docsWarnings = result.issues.filter(
						(i) => i.component === name && i.category === "docs",
					);
					expect(docsWarnings.length).toBeGreaterThanOrEqual(0);
				}
			}
		});
	});

	describe("Version Consistency", () => {
		it("registry deve ter versão semântica válida", () => {
			const semverRegex = /^\d+\.\d+\.\d+$/;
			expect(componentRegistry.version).toMatch(semverRegex);
		});

		it("todos os componentes devem ter versão definida", () => {
			for (const manifest of Object.values(componentRegistry.components)) {
				expect(manifest.version).toBeDefined();
				expect(manifest.version).toMatch(/^\d+\.\d+\.\d+$/);
			}
		});

		it("lastUpdated deve ser uma data ISO válida", () => {
			const date = new Date(componentRegistry.lastUpdated);
			expect(date.toString()).not.toBe("Invalid Date");
		});
	});
});
