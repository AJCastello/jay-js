import type {
	ComponentManifest,
	ComponentRegistry,
	HandlerDependency,
} from "../manifests/types";
import { componentRegistry } from "../manifests/components";

/**
 * Resultado da resolução de dependências
 */
export interface ResolutionResult {
	/** Componentes a serem instalados (ordem correta) */
	components: string[];
	/** Handlers auxiliares necessários */
	handlers: HandlerDependency[];
	/** Utilitários necessários */
	utils: string[];
	/** Pacotes npm necessários */
	npm: string[];
	/** Árvore de dependências para exibição */
	tree: DependencyNode[];
}

/**
 * Nó da árvore de dependências para visualização
 */
export interface DependencyNode {
	name: string;
	type: "component" | "handler" | "util" | "npm";
	required: boolean;
	children: DependencyNode[];
}

/**
 * Opções de resolução
 */
export interface ResolutionOptions {
	/** Incluir dependências opcionais */
	includeOptional?: boolean;
	/** Incluir apenas componentes (sem handlers/utils) */
	componentsOnly?: boolean;
	/** Registry customizado (para testes) */
	registry?: ComponentRegistry;
}

/**
 * Resolve todas as dependências de um ou mais componentes
 *
 * @param componentNames - Nomes dos componentes a instalar
 * @param options - Opções de resolução
 * @returns Resultado com todos os componentes, handlers e utils necessários
 *
 * @example
 * ```typescript
 * const result = resolveDependencies(['modal'], { includeOptional: false });
 * // result.components = ['modal-box', 'modal-backdrop', 'modal']
 * // result.handlers = [{ name: 'handle-modal', description: '...', prompt: true }]
 * // result.utils = ['cn']
 * ```
 */
export function resolveDependencies(
	componentNames: string[],
	options: ResolutionOptions = {},
): ResolutionResult {
	const {
		includeOptional = false,
		componentsOnly = false,
		registry = componentRegistry,
	} = options;

	const components = new Set<string>();
	const handlers = new Map<string, HandlerDependency>();
	const utils = new Set<string>();
	const npm = new Set<string>();
	const tree: DependencyNode[] = [];

	// Validar componentes solicitados
	for (const name of componentNames) {
		if (!registry.components[name]) {
			throw new Error(
				`Componente "${name}" não encontrado no manifesto. Componentes disponíveis: ${Object.keys(registry.components).join(", ")}`,
			);
		}
	}

	// Resolver dependências para cada componente
	for (const name of componentNames) {
		const node = resolveComponent(
			name,
			registry,
			components,
			handlers,
			utils,
			npm,
			includeOptional,
			componentsOnly,
		);
		tree.push(node);
	}

	// Ordenar componentes para instalação (dependências primeiro)
	const orderedComponents = topologicalSort(
		Array.from(components),
		registry,
	);

	return {
		components: orderedComponents,
		handlers: Array.from(handlers.values()),
		utils: Array.from(utils),
		npm: Array.from(npm),
		tree,
	};
}

/**
 * Resolve um componente individual recursivamente
 */
function resolveComponent(
	name: string,
	registry: ComponentRegistry,
	components: Set<string>,
	handlers: Map<string, HandlerDependency>,
	utils: Set<string>,
	npm: Set<string>,
	includeOptional: boolean,
	componentsOnly: boolean,
): DependencyNode {
	const manifest = registry.components[name];
	if (!manifest) {
		throw new Error(`Componente "${name}" não encontrado no manifesto`);
	}

	// Adicionar componente principal
	components.add(name);

	const node: DependencyNode = {
		name,
		type: "component",
		required: true,
		children: [],
	};

	const deps = manifest.dependencies;
	if (!deps) {
		return node;
	}

	// Resolver sub-componentes (sempre obrigatórios)
	if (deps.components) {
		for (const depName of deps.components) {
			if (!components.has(depName)) {
				const childNode = resolveComponent(
					depName,
					registry,
					components,
					handlers,
					utils,
					npm,
					includeOptional,
					componentsOnly,
				);
				node.children.push(childNode);
			}
		}
	}

	// Adicionar handlers (se não for componentsOnly)
	if (!componentsOnly && deps.handlers) {
		for (const handler of deps.handlers) {
			if (!handlers.has(handler.name)) {
				handlers.set(handler.name, handler);
				node.children.push({
					name: handler.name,
					type: "handler",
					required: true,
					children: [],
				});
			}
		}
	}

	// Adicionar utilitários (se não for componentsOnly)
	if (!componentsOnly && deps.utils) {
		for (const util of deps.utils) {
			if (!utils.has(util)) {
				utils.add(util);
				node.children.push({
					name: util,
					type: "util",
					required: true,
					children: [],
				});
			}
		}
	}

	// Adicionar pacotes npm (se não for componentsOnly)
	if (!componentsOnly && deps.npm) {
		for (const pkg of deps.npm) {
			if (!npm.has(pkg)) {
				npm.add(pkg);
				node.children.push({
					name: pkg,
					type: "npm",
					required: true,
					children: [],
				});
			}
		}
	}

	return node;
}

/**
 * Ordena componentes topologicamente (dependências primeiro)
 *
 * Garante que sub-componentes sejam instalados antes dos componentes que os utilizam
 */
function topologicalSort(
	componentNames: string[],
	registry: ComponentRegistry,
): string[] {
	const visited = new Set<string>();
	const result: string[] = [];

	function visit(name: string) {
		if (visited.has(name)) {
			return;
		}

		visited.add(name);

		const manifest = registry.components[name];
		if (manifest?.dependencies?.components) {
			for (const dep of manifest.dependencies.components) {
				if (componentNames.includes(dep)) {
					visit(dep);
				}
			}
		}

		result.push(name);
	}

	for (const name of componentNames) {
		visit(name);
	}

	return result;
}

/**
 * Formata a árvore de dependências para exibição no terminal
 *
 * @param tree - Árvore de dependências
 * @param indent - Nível de indentação
 * @returns Linhas formatadas para exibição
 */
export function formatDependencyTree(
	tree: DependencyNode[],
	indent = 0,
): string[] {
	const lines: string[] = [];
	const prefix = "  ".repeat(indent);

	for (let i = 0; i < tree.length; i++) {
		const node = tree[i];
		const isLast = i === tree.length - 1;
		const connector = isLast ? "└─" : "├─";

		// Formatar tipo e nome
		let label = "";
		switch (node.type) {
			case "component":
				label = `${node.name} (component)`;
				break;
			case "handler":
				label = `${node.name} (handler)`;
				break;
			case "util":
				label = `${node.name} (utility)`;
				break;
			case "npm":
				label = `${node.name} (npm)`;
				break;
		}

		lines.push(`${prefix}${connector} ${label}`);

		// Processar filhos recursivamente
		if (node.children.length > 0) {
			const childPrefix = isLast ? "  " : "│ ";
			const childLines = formatDependencyTree(node.children, indent + 1);
			lines.push(...childLines.map((line) => `${prefix}${childPrefix}${line}`));
		}
	}

	return lines;
}

/**
 * Gera estatísticas da resolução
 */
export function getResolutionStats(result: ResolutionResult): {
	totalComponents: number;
	totalHandlers: number;
	totalUtils: number;
	totalNpm: number;
	promptHandlers: number;
} {
	return {
		totalComponents: result.components.length,
		totalHandlers: result.handlers.length,
		totalUtils: result.utils.length,
		totalNpm: result.npm.length,
		promptHandlers: result.handlers.filter((h) => h.prompt).length,
	};
}
