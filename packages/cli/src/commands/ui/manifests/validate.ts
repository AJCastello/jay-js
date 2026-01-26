import type {
	ComponentCategory,
	ComponentDependencies,
	ComponentManifest,
	ComponentRegistry,
} from "./types";

/**
 * Validation utilities for Jay.js Component Manifest
 *
 * Funções para validar integridade e consistência do manifesto de componentes,
 * incluindo verificação de dependências circulares, componentes órfãos e
 * consistência dos arquivos.
 */

// ===========================================
// VALIDATION RESULT TYPES
// ===========================================

export interface ValidationIssue {
	severity: "error" | "warning" | "info";
	component: string;
	category: string;
	message: string;
	details?: string;
}

export interface ValidationResult {
	valid: boolean;
	issues: ValidationIssue[];
	summary: {
		total: number;
		errors: number;
		warnings: number;
		info: number;
	};
}

// ===========================================
// VALIDATION FUNCTIONS
// ===========================================

/**
 * Valida o manifesto completo de componentes
 */
export function validateRegistry(registry: ComponentRegistry): ValidationResult {
	const issues: ValidationIssue[] = [];

	// Valida estrutura básica
	if (!registry.version) {
		issues.push({
			severity: "error",
			component: "registry",
			category: "structure",
			message: "Versão do registry não está definida",
		});
	}

	if (!registry.lastUpdated) {
		issues.push({
			severity: "warning",
			component: "registry",
			category: "structure",
			message: "Data de atualização não está definida",
		});
	}

	// Valida cada componente
	for (const [name, manifest] of Object.entries(registry.components)) {
		const componentIssues = validateComponent(name, manifest, registry);
		issues.push(...componentIssues);
	}

	// Valida dependências
	const dependencyIssues = validateDependencies(registry);
	issues.push(...dependencyIssues);

	// Gera sumário
	const summary = {
		total: issues.length,
		errors: issues.filter((i) => i.severity === "error").length,
		warnings: issues.filter((i) => i.severity === "warning").length,
		info: issues.filter((i) => i.severity === "info").length,
	};

	return {
		valid: summary.errors === 0,
		issues,
		summary,
	};
}

/**
 * Valida um componente individual
 */
export function validateComponent(
	name: string,
	manifest: ComponentManifest,
	registry: ComponentRegistry,
): ValidationIssue[] {
	const issues: ValidationIssue[] = [];

	// Valida nome
	if (name !== manifest.name) {
		issues.push({
			severity: "error",
			component: name,
			category: "naming",
			message: `Nome no manifesto "${manifest.name}" não coincide com a chave "${name}"`,
		});
	}

	// Valida descrição
	if (!manifest.description || manifest.description.length < 10) {
		issues.push({
			severity: "warning",
			component: name,
			category: "description",
			message: "Descrição muito curta ou ausente",
		});
	}

	// Valida categoria
	const validCategories: ComponentCategory[] = [
		"layout",
		"form",
		"navigation",
		"feedback",
		"display",
		"data",
		"interactive",
		"composition",
	];
	if (!validCategories.includes(manifest.category)) {
		issues.push({
			severity: "error",
			component: name,
			category: "category",
			message: `Categoria inválida: "${manifest.category}"`,
			details: `Categorias válidas: ${validCategories.join(", ")}`,
		});
	}

	// Valida tipo
	if (manifest.type !== "primary" && manifest.type !== "sub") {
		issues.push({
			severity: "error",
			component: name,
			category: "type",
			message: `Tipo inválido: "${manifest.type}"`,
			details: 'Tipos válidos: "primary" ou "sub"',
		});
	}

	// Valida arquivos
	if (!manifest.files.component || !manifest.files.component.endsWith(".tsx")) {
		issues.push({
			severity: "error",
			component: name,
			category: "files",
			message: "Arquivo de componente inválido ou ausente",
			details: "Deve terminar com .tsx",
		});
	}

	if (!manifest.files.types || !manifest.files.types.endsWith(".types.ts")) {
		issues.push({
			severity: "error",
			component: name,
			category: "files",
			message: "Arquivo de tipos inválido ou ausente",
			details: "Deve terminar com .types.ts",
		});
	}

	if (!manifest.files.index || !manifest.files.index.endsWith("index.ts")) {
		issues.push({
			severity: "error",
			component: name,
			category: "files",
			message: "Arquivo index inválido ou ausente",
		});
	}

	// Valida versão
	if (!manifest.version) {
		issues.push({
			severity: "warning",
			component: name,
			category: "version",
			message: "Versão não está definida",
		});
	}

	// Valida se componente primary tem documentação
	if (manifest.type === "primary" && !manifest.docs) {
		issues.push({
			severity: "info",
			component: name,
			category: "docs",
			message: "Componente primário sem link de documentação",
		});
	}

	// Valida se componentes sub-componentes existem
	if (manifest.dependencies?.components) {
		for (const dep of manifest.dependencies.components) {
			if (!registry.components[dep]) {
				issues.push({
					severity: "error",
					component: name,
					category: "dependencies",
					message: `Dependência de componente "${dep}" não existe no registry`,
				});
			}
		}
	}

	return issues;
}

/**
 * Valida dependências entre componentes
 */
export function validateDependencies(
	registry: ComponentRegistry,
): ValidationIssue[] {
	const issues: ValidationIssue[] = [];

	// Verifica componentes órfãos (sub-componentes sem parent)
	const subComponents = Object.entries(registry.components)
		.filter(([_, manifest]) => manifest.type === "sub")
		.map(([name]) => name);

	const referencedSubComponents = new Set<string>();
	for (const manifest of Object.values(registry.components)) {
		if (manifest.dependencies?.components) {
			for (const dep of manifest.dependencies.components) {
				referencedSubComponents.add(dep);
			}
		}
	}

	for (const sub of subComponents) {
		if (!referencedSubComponents.has(sub)) {
			issues.push({
				severity: "warning",
				component: sub,
				category: "orphan",
				message: "Sub-componente órfão (não referenciado por nenhum componente)",
			});
		}
	}

	// Verifica dependências circulares
	const circularIssues = detectCircularDependencies(registry);
	issues.push(...circularIssues);

	// Verifica se todos os componentes requerem cn.ts
	for (const [name, manifest] of Object.entries(registry.components)) {
		if (!manifest.dependencies?.utils?.includes("cn")) {
			issues.push({
				severity: "warning",
				component: name,
				category: "utilities",
				message: 'Componente não declara dependência do utilitário "cn"',
				details: "Todos os componentes Jay.js devem utilizar o utilitário cn",
			});
		}
	}

	// Verifica se componentes com cn.ts têm as dependências npm corretas
	for (const [name, manifest] of Object.entries(registry.components)) {
		if (manifest.dependencies?.utils?.includes("cn")) {
			const npmDeps = manifest.dependencies.npm || [];
			if (!npmDeps.includes("clsx") || !npmDeps.includes("tailwind-merge")) {
				issues.push({
					severity: "error",
					component: name,
					category: "npm",
					message:
						'Componente usa "cn" mas não declara dependências npm necessárias',
					details: 'Deve incluir "clsx" e "tailwind-merge"',
				});
			}
		}
	}

	return issues;
}

/**
 * Detecta dependências circulares entre componentes
 */
export function detectCircularDependencies(
	registry: ComponentRegistry,
): ValidationIssue[] {
	const issues: ValidationIssue[] = [];
	const visited = new Set<string>();
	const recursionStack = new Set<string>();

	function dfs(name: string, path: string[] = []): void {
		if (recursionStack.has(name)) {
			// Dependência circular encontrada
			const cycle = [...path, name];
			issues.push({
				severity: "error",
				component: name,
				category: "circular",
				message: "Dependência circular detectada",
				details: `Ciclo: ${cycle.join(" → ")}`,
			});
			return;
		}

		if (visited.has(name)) {
			return;
		}

		visited.add(name);
		recursionStack.add(name);

		const manifest = registry.components[name];
		if (manifest?.dependencies?.components) {
			for (const dep of manifest.dependencies.components) {
				if (registry.components[dep]) {
					dfs(dep, [...path, name]);
				}
			}
		}

		recursionStack.delete(name);
	}

	for (const name of Object.keys(registry.components)) {
		if (!visited.has(name)) {
			dfs(name);
		}
	}

	return issues;
}

/**
 * Gera relatório de validação formatado
 */
export function formatValidationReport(result: ValidationResult): string {
	const lines: string[] = [];

	lines.push("========================================");
	lines.push("JAY.JS COMPONENT MANIFEST VALIDATION");
	lines.push("========================================");
	lines.push("");

	lines.push("SUMMARY:");
	lines.push(`  Total Issues: ${result.summary.total}`);
	lines.push(`  Errors: ${result.summary.errors}`);
	lines.push(`  Warnings: ${result.summary.warnings}`);
	lines.push(`  Info: ${result.summary.info}`);
	lines.push("");

	if (result.valid) {
		lines.push("✓ Manifest is VALID");
	} else {
		lines.push("✗ Manifest is INVALID");
	}
	lines.push("");

	if (result.issues.length > 0) {
		lines.push("ISSUES:");
		lines.push("");

		// Agrupa por severidade
		const errors = result.issues.filter((i) => i.severity === "error");
		const warnings = result.issues.filter((i) => i.severity === "warning");
		const info = result.issues.filter((i) => i.severity === "info");

		if (errors.length > 0) {
			lines.push("ERRORS:");
			for (const issue of errors) {
				lines.push(
					`  ✗ [${issue.component}] ${issue.category}: ${issue.message}`,
				);
				if (issue.details) {
					lines.push(`    Details: ${issue.details}`);
				}
			}
			lines.push("");
		}

		if (warnings.length > 0) {
			lines.push("WARNINGS:");
			for (const issue of warnings) {
				lines.push(
					`  ⚠ [${issue.component}] ${issue.category}: ${issue.message}`,
				);
				if (issue.details) {
					lines.push(`    Details: ${issue.details}`);
				}
			}
			lines.push("");
		}

		if (info.length > 0) {
			lines.push("INFO:");
			for (const issue of info) {
				lines.push(
					`  ℹ [${issue.component}] ${issue.category}: ${issue.message}`,
				);
				if (issue.details) {
					lines.push(`    Details: ${issue.details}`);
				}
			}
			lines.push("");
		}
	}

	lines.push("========================================");

	return lines.join("\n");
}

/**
 * Retorna estatísticas do manifesto
 */
export function getManifestStats(registry: ComponentRegistry): {
	total: number;
	primary: number;
	sub: number;
	byCategory: Record<ComponentCategory, number>;
	withHandlers: number;
	totalDependencies: {
		components: number;
		handlers: number;
		utils: number;
		npm: number;
	};
} {
	const byCategory: Record<ComponentCategory, number> = {
		layout: 0,
		form: 0,
		navigation: 0,
		feedback: 0,
		display: 0,
		data: 0,
		interactive: 0,
		composition: 0,
	};

	let withHandlers = 0;
	const totalDependencies = {
		components: 0,
		handlers: 0,
		utils: 0,
		npm: 0,
	};

	const components = Object.values(registry.components);

	for (const manifest of components) {
		byCategory[manifest.category]++;

		if (manifest.dependencies?.handlers && manifest.dependencies.handlers.length > 0) {
			withHandlers++;
			totalDependencies.handlers += manifest.dependencies.handlers.length;
		}

		if (manifest.dependencies?.components) {
			totalDependencies.components += manifest.dependencies.components.length;
		}

		if (manifest.dependencies?.utils) {
			totalDependencies.utils += manifest.dependencies.utils.length;
		}

		if (manifest.dependencies?.npm) {
			totalDependencies.npm += manifest.dependencies.npm.length;
		}
	}

	return {
		total: components.length,
		primary: components.filter((m) => m.type === "primary").length,
		sub: components.filter((m) => m.type === "sub").length,
		byCategory,
		withHandlers,
		totalDependencies,
	};
}
