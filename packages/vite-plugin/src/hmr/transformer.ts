/**
 * @file HMR Transformer for Jay JS
 * @description Transforms JSX/TSX files to add HMR support for components
 */

import MagicString from "magic-string";
import { parse } from "@babel/parser";
import _traverse, { type NodePath } from "@babel/traverse";
import * as t from "@babel/types";

// Handle both ESM and CJS imports
const traverse = typeof _traverse === "function" ? _traverse : (_traverse as { default: typeof _traverse }).default;

/**
 * Options for HMR transformation
 */
export interface HMRTransformOptions {
	/** Enable granular HMR based on component signature */
	granular?: boolean;
	/** Generate source locations for debugging */
	sourceLocations?: boolean;
}

/**
 * Result of HMR transformation
 */
export interface HMRTransformResult {
	code: string;
	map: ReturnType<MagicString["generateMap"]> | null;
	hasHMR: boolean;
	components: string[];
}

/**
 * State for tracking transformations
 */
interface TransformState {
	hasComponents: boolean;
	componentNames: string[];
	registryImported: boolean;
	needsHMR: boolean;
}

/**
 * Checks if a name is a valid component name (PascalCase)
 */
function isComponentName(name: string): boolean {
	return /^[A-Z][a-zA-Z0-9]*$/.test(name);
}

/**
 * Checks if a function body contains JSX
 */
function hasJSXInBody(node: t.Node): boolean {
	let found = false;

	traverse(
		t.file(t.program([t.expressionStatement(node as t.Expression)])),
		{
			JSXElement() {
				found = true;
			},
			JSXFragment() {
				found = true;
			},
		},
		undefined,
		{ skipInitial: true },
	);

	return found;
}

/**
 * Generates a simple hash for a string
 */
function simpleHash(str: string): string {
	let hash = 0;
	for (let i = 0; i < str.length; i++) {
		const char = str.charCodeAt(i);
		hash = (hash << 5) - hash + char;
		hash = hash & hash; // Convert to 32bit integer
	}
	return Math.abs(hash).toString(16);
}

/**
 * Transforms a file to add HMR support
 */
export function transformHMR(
	code: string,
	id: string,
	options: HMRTransformOptions = {},
): HMRTransformResult {
	const { granular = true, sourceLocations = true } = options;

	const result: HMRTransformResult = {
		code,
		map: null,
		hasHMR: false,
		components: [],
	};

	// Check if file might have JSX
	if (!code.includes("<") || (!code.includes("function") && !code.includes("const") && !code.includes("=>"))) {
		return result;
	}

	let ast: t.File;
	try {
		ast = parse(code, {
			sourceType: "module",
			plugins: ["jsx", "typescript"],
			sourceFilename: id,
		});
	} catch {
		return result;
	}

	const s = new MagicString(code);
	const state: TransformState = {
		hasComponents: false,
		componentNames: [],
		registryImported: false,
		needsHMR: false,
	};

	// Collect component declarations
	const componentDeclarations: Array<{
		name: string;
		node: t.Node;
		start: number;
		end: number;
		type: "function" | "variable";
	}> = [];

	traverse(ast, {
		// Function declarations: function MyComponent() { ... }
		FunctionDeclaration(path: NodePath<t.FunctionDeclaration>) {
			const { node } = path;
			if (!node.id || !isComponentName(node.id.name)) return;

			// Check if it's at program level
			if (!path.parentPath?.isProgram() && !path.parentPath?.isExportNamedDeclaration()) return;

			// Check if body contains JSX
			if (!hasJSXInBody(node.body)) return;

			componentDeclarations.push({
				name: node.id.name,
				node,
				start: node.start!,
				end: node.end!,
				type: "function",
			});
		},

		// Variable declarations: const MyComponent = () => { ... }
		VariableDeclaration(path: NodePath<t.VariableDeclaration>) {
			const { node } = path;

			// Check if it's at program level
			if (!path.parentPath?.isProgram() && !path.parentPath?.isExportNamedDeclaration()) return;

			for (const declarator of node.declarations) {
				if (!t.isIdentifier(declarator.id)) continue;
				if (!isComponentName(declarator.id.name)) continue;

				const init = declarator.init;
				if (!init) continue;

				// Check for arrow function or function expression
				if (!t.isArrowFunctionExpression(init) && !t.isFunctionExpression(init)) continue;

				// Check if body contains JSX
				const body = t.isBlockStatement(init.body) ? init.body : init.body;
				if (!hasJSXInBody(body)) continue;

				componentDeclarations.push({
					name: declarator.id.name,
					node: init,
					start: declarator.start!,
					end: declarator.end!,
					type: "variable",
				});
			}
		},
	});

	if (componentDeclarations.length === 0) {
		return result;
	}

	// Mark that we need HMR
	state.needsHMR = true;
	state.hasComponents = true;

	// Generate file-relative path
	const filePath = id.replace(/\\/g, "/");
	const fileName = filePath.split("/").pop() || id;

	// Add HMR runtime import at the top - use @jay-js/vite-plugin/hmr
	const hmrImport = `import { $$registry, $$component, $$refresh } from "@jay-js/vite-plugin/hmr";\n`;
	s.prepend(hmrImport);

	// Add registry creation
	const registryDecl = `const __HMR_REGISTRY__ = $$registry();\n`;
	s.prepend(registryDecl);

	// Transform each component
	for (const comp of componentDeclarations) {
		const componentId = `${fileName}:${comp.name}`;
		state.componentNames.push(comp.name);

		// Build options
		const optionsParts: string[] = [];

		if (sourceLocations && (comp.node as t.Node & { loc?: t.SourceLocation }).loc) {
			const loc = (comp.node as t.Node & { loc: t.SourceLocation }).loc.start;
			optionsParts.push(`location: "${filePath}:${loc.line}:${loc.column}"`);
		}

		if (granular) {
			const funcCode = code.slice(comp.start, comp.end);
			const signature = simpleHash(funcCode);
			optionsParts.push(`signature: "${signature}"`);
		}

		const optionsStr = optionsParts.length > 0 ? `, { ${optionsParts.join(", ")} }` : "";

		if (comp.type === "function") {
			// For function declarations, we need to wrap them
			// function MyComponent() { ... }
			// becomes:
			// function _MyComponent() { ... }
			// const MyComponent = $$component(__HMR_REGISTRY__, "file:MyComponent", _MyComponent, options);

			const originalCode = code.slice(comp.start, comp.end);
			const renamedCode = originalCode.replace(`function ${comp.name}`, `function _${comp.name}_Original`);
			const wrapperCode = `${renamedCode}\nconst ${comp.name} = $$component(__HMR_REGISTRY__, "${componentId}", _${comp.name}_Original${optionsStr})`;

			s.overwrite(comp.start, comp.end, wrapperCode);
		} else {
			// For variable declarations: const MyComponent = () => { ... }
			// becomes:
			// const _MyComponent_Original = () => { ... }
			// const MyComponent = $$component(__HMR_REGISTRY__, "file:MyComponent", _MyComponent_Original, options);

			const fullCode = code.slice(comp.start, comp.end);
			const equalIdx = fullCode.indexOf("=");
			const funcPart = fullCode.slice(equalIdx + 1).trim();

			const wrapperCode = `_${comp.name}_Original = ${funcPart};\nconst ${comp.name} = $$component(__HMR_REGISTRY__, "${componentId}", _${comp.name}_Original${optionsStr})`;

			s.overwrite(comp.start, comp.end, `const ${wrapperCode}`);
		}
	}

	// Add HMR accept block at the end
	const hmrBlock = `
if (import.meta.hot) {
  $$refresh(import.meta.hot, __HMR_REGISTRY__);
}
`;
	s.append(hmrBlock);

	result.code = s.toString();
	result.map = s.generateMap({ hires: true });
	result.hasHMR = true;
	result.components = state.componentNames;

	return result;
}

/**
 * Checks if a file should be transformed for HMR
 */
export function shouldTransformForHMR(id: string): boolean {
	// Only transform JSX/TSX files
	if (!/\.[jt]sx?$/.test(id)) return false;

	// Skip node_modules
	if (id.includes("node_modules")) return false;

	// Skip test files
	if (id.includes(".test.") || id.includes(".spec.")) return false;

	return true;
}
