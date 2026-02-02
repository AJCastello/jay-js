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

	// Build a valid program based on the node type
	let statements: t.Statement[];

	if (t.isBlockStatement(node)) {
		// BlockStatement (function body) - use its statements directly
		statements = node.body;
	} else if (t.isExpression(node)) {
		// Expression (arrow function with expression body)
		statements = [t.expressionStatement(node)];
	} else if (t.isStatement(node)) {
		// Any other statement
		statements = [node];
	} else {
		// Unknown node type, return false
		return false;
	}

	traverse(
		t.file(t.program(statements)),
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
		isExported: boolean;
		isDefaultExport: boolean;
		exportStart?: number;
	}> = [];

	traverse(ast, {
		// Function declarations: function MyComponent() { ... }
		FunctionDeclaration(path: NodePath<t.FunctionDeclaration>) {
			const { node } = path;
			if (!node.id || !isComponentName(node.id.name)) return;

			// Check if it's at program level or exported
			const parent = path.parentPath;
			const isExportNamed = parent?.isExportNamedDeclaration();
			const isExportDefault = parent?.isExportDefaultDeclaration();
			const isTopLevel = parent?.isProgram();

			if (!isTopLevel && !isExportNamed && !isExportDefault) return;

			// Check if body contains JSX
			if (!hasJSXInBody(node.body)) return;

			componentDeclarations.push({
				name: node.id.name,
				node,
				start: isExportNamed || isExportDefault ? (parent.node as t.Node).start! : node.start!,
				end: node.end!,
				type: "function",
				isExported: isExportNamed === true,
				isDefaultExport: isExportDefault === true,
				exportStart: isExportNamed || isExportDefault ? (parent.node as t.Node).start! : undefined,
			});
		},

		// Variable declarations: const MyComponent = () => { ... }
		VariableDeclaration(path: NodePath<t.VariableDeclaration>) {
			const { node } = path;

			// Check if it's at program level or exported
			const parent = path.parentPath;
			const isExportNamed = parent?.isExportNamedDeclaration();
			const isTopLevel = parent?.isProgram();

			if (!isTopLevel && !isExportNamed) return;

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
					start: isExportNamed ? (parent.node as t.Node).start! : node.start!,
					end: node.end!,
					type: "variable",
					isExported: isExportNamed === true,
					isDefaultExport: false,
					exportStart: isExportNamed ? (parent.node as t.Node).start! : undefined,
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

	// Add HMR runtime import and registry at the top - use client-only bundle (no Babel)
	// IMPORTANTE: Adicionar tudo de uma vez para manter a ordem correta
	const hmrPreamble = `import { $$registry, $$component, $$refresh } from "@jay-js/vite-plugin/hmr/client";
const __HMR_REGISTRY__ = $$registry();
`;
	s.prepend(hmrPreamble);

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

		// Determine the export keyword to preserve
		const exportKeyword = comp.isDefaultExport ? "export default " : comp.isExported ? "export " : "";

		if (comp.type === "function") {
			// For function declarations:
			// export function MyComponent() { ... }
			// becomes:
			// function _MyComponent_Original() { ... }
			// export const MyComponent = $$component(__HMR_REGISTRY__, "file:MyComponent", _MyComponent_Original, options);

			// Find the actual function start (after export keyword if present)
			const fullCode = code.slice(comp.start, comp.end);
			const functionKeywordIdx = fullCode.indexOf("function ");
			const functionStart = comp.start + (functionKeywordIdx >= 0 ? functionKeywordIdx : 0);
			const functionCode = code.slice(functionStart, comp.end);

			const renamedCode = functionCode.replace(`function ${comp.name}`, `function _${comp.name}_Original`);
			const wrapperCode = `${renamedCode}\n${exportKeyword}const ${comp.name} = $$component(__HMR_REGISTRY__, "${componentId}", _${comp.name}_Original${optionsStr})`;

			s.overwrite(comp.start, comp.end, wrapperCode);
		} else {
			// For variable declarations:
			// export const MyComponent = () => { ... }
			// becomes:
			// const _MyComponent_Original = () => { ... };
			// export const MyComponent = $$component(__HMR_REGISTRY__, "file:MyComponent", _MyComponent_Original, options);

			const fullCode = code.slice(comp.start, comp.end);

			// Find where the variable declaration starts (after export keyword if present)
			const constIdx = fullCode.indexOf("const ");
			const letIdx = fullCode.indexOf("let ");
			const varIdx = fullCode.indexOf("var ");
			const declStart = Math.min(
				constIdx >= 0 ? constIdx : Infinity,
				letIdx >= 0 ? letIdx : Infinity,
				varIdx >= 0 ? varIdx : Infinity,
			);

			// Get the function part (after the =)
			const codeAfterDecl = fullCode.slice(declStart);
			const equalIdx = codeAfterDecl.indexOf("=");
			const funcPart = codeAfterDecl.slice(equalIdx + 1).trim();

			const wrapperCode = `const _${comp.name}_Original = ${funcPart};\n${exportKeyword}const ${comp.name} = $$component(__HMR_REGISTRY__, "${componentId}", _${comp.name}_Original${optionsStr})`;

			s.overwrite(comp.start, comp.end, wrapperCode);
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
