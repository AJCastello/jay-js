/**
 * Transformer JSX para Inspector Panel
 *
 * Instrumenta código JSX e factory functions com metadados de debug
 * para habilitar funcionalidade click-to-source.
 *
 * Diferente do inspector antigo que só detectava factory functions,
 * este transformer detecta AMBOS:
 * - JSX elements: <Box>Hello</Box>
 * - Factory functions: Box({ children: "Hello" })
 *
 * Para JSX: Injeta data-attributes diretamente nos elementos
 * Para Factory Functions: Envolve a chamada com a função de instrumentação
 */

import { parse } from "@babel/parser";
import type { NodePath } from "@babel/traverse";
import * as traverse from "@babel/traverse";
import * as t from "@babel/types";
import MagicString from "magic-string";
import type {
	InspectorComponentMetadata,
	InstrumentedCallExpression,
	TransformResult,
	TransformerOptions,
} from "./types.js";

/**
 * Lista de componentes conhecidos do Jay JS
 */
export const JAYJS_KNOWN_COMPONENTS = [
	"Base",
	"Box",
	"Button",
	"Typography",
	"Input",
	"TextInput",
	"TextArea",
	"Checkbox",
	"Radio",
	"Select",
	"SelectItem",
	"Form",
	"Link",
	"Img",
	"List",
	"ListItem",
	"Section",
	"Progress",
	"Range",
	"FileInput",
	"Fragment",
	"Outlet",
] as const;

/**
 * Nome da função de debug injetada no código
 */
const DEBUG_FUNCTION_NAME = "__jayjs_inspector__";

/**
 * Import statement para a função de debug
 */
const DEBUG_IMPORT_STATEMENT = `import { ${DEBUG_FUNCTION_NAME} } from '@jay-js/devtools/runtime';\n`;

/**
 * Opções padrão do transformer
 */
const DEFAULT_OPTIONS: Required<TransformerOptions> = {
	detectJsx: true,
	detectFactoryFunctions: true,
	knownComponents: [...JAYJS_KNOWN_COMPONENTS],
	detectCustomComponents: true,
	detectHtmlElements: true,
};

/**
 * Verifica se um nome é um componente Jay JS
 * Usa heurísticas: componentes conhecidos ou PascalCase
 */
export function isJayJsComponent(name: string, options: Required<TransformerOptions>): boolean {
	// Verificar componentes conhecidos
	if (options.knownComponents.includes(name)) {
		return true;
	}

	// Se detecção de componentes customizados está habilitada, verificar PascalCase
	if (options.detectCustomComponents) {
		// PascalCase: começa com maiúscula, seguido de letras/números
		// Exclui nomes muito curtos e nomes que parecem constantes (ALL_CAPS)
		if (/^[A-Z][a-zA-Z0-9]*$/.test(name) && name.length > 1) {
			// Excluir nomes que são ALL_CAPS (constantes)
			if (name !== name.toUpperCase()) {
				return true;
			}
		}
	}

	return false;
}

/**
 * Extrai linha e coluna a partir da posição no código fonte
 */
export function getLineAndColumn(source: string, position: number): { line: number; column: number } {
	const lines = source.substring(0, position).split("\n");
	return {
		line: lines.length,
		column: lines[lines.length - 1].length + 1,
	};
}

/**
 * Gera código de instrumentação para um componente
 */
function generateDebugCode(originalCall: string, metadata: InspectorComponentMetadata): string {
	return `${DEBUG_FUNCTION_NAME}(${originalCall}, ${JSON.stringify(metadata)})`;
}

/**
 * Gera os data attributes para injeção em JSX usando a sintaxe do Jay JS
 * No Jay JS, dataset é passado como: dataset={{ prop: "value" }}
 */
function generateJsxDataAttributes(metadata: InspectorComponentMetadata): string {
	// Escape aspas duplas no file path e component name
	const escapedFile = metadata.file.replace(/"/g, '\\"');
	const escapedComponent = metadata.component.replace(/"/g, '\\"');

	return ` dataset={{ jayjsComponent: "${escapedComponent}", jayjsFile: "${escapedFile}", jayjsLine: "${metadata.line}", jayjsColumn: "${metadata.column}", jayjsJsx: "true" }}`;
}

/**
 * Informação de injeção JSX
 */
interface JsxInjection {
	/** Posição para inserir os atributos (após o nome do componente) */
	position: number;
	/** Atributos a inserir */
	attributes: string;
	/** Metadados do componente */
	metadata: InspectorComponentMetadata;
}

/**
 * Transforma código fonte para instrumentar componentes Jay JS
 *
 * @param source - Código fonte original
 * @param filename - Nome do arquivo sendo transformado
 * @param options - Opções de transformação
 * @returns Resultado da transformação com código instrumentado
 */
export function transformJsxSource(
	source: string,
	filename: string,
	options: TransformerOptions = {},
): TransformResult {
	const resolvedOptions: Required<TransformerOptions> = {
		...DEFAULT_OPTIONS,
		...options,
		knownComponents: options.knownComponents ?? [...DEFAULT_OPTIONS.knownComponents],
	};

	const result: TransformResult = {
		code: null,
		componentsCount: 0,
		detectedComponents: [],
	};

	try {
		// Parse do código fonte
		const ast = parse(source, {
			sourceType: "module",
			plugins: ["typescript", "jsx"],
		});

		// Separar JSX injections (apenas adicionar atributos) de factory function wraps
		const jsxInjections: JsxInjection[] = [];
		const factoryFunctionCalls: InstrumentedCallExpression[] = [];

		// Traverse AST para encontrar componentes
		// biome-ignore lint/suspicious/noExplicitAny: Necessário para compatibilidade ESM/CJS do babel/traverse
		const traverseFn = (traverse as any).default?.default || (traverse as any).default || traverse;

		traverseFn(ast, {
			// Detectar JSX Elements - Adicionar data-attributes
			JSXOpeningElement(path: NodePath<t.JSXOpeningElement>) {
				if (!resolvedOptions.detectJsx) return;

				const node = path.node;
				let componentName = "";

				// Verificar se é um JSXIdentifier (não JSXMemberExpression ou JSXNamespacedName)
				if (t.isJSXIdentifier(node.name)) {
					componentName = node.name.name;

					// Verificar se é elemento HTML nativo (lowercase)
					const isHtmlElement = /^[a-z]/.test(componentName);

					// Se for elemento HTML e detectHtmlElements está desabilitado, pular
					if (isHtmlElement && !resolvedOptions.detectHtmlElements) {
						return;
					}

					// Se for componente (PascalCase), verificar se é Jay JS
					if (!isHtmlElement && !isJayJsComponent(componentName, resolvedOptions)) {
						return;
					}
				} else {
					// JSXMemberExpression (ex: <Namespace.Component />) - pular por enquanto
					return;
				}

				const { line, column } = getLineAndColumn(source, node.start || 0);

				const metadata: InspectorComponentMetadata = {
					component: componentName,
					file: filename,
					line,
					column,
					isJsx: true,
					sourceLocation: {
						start: node.start || 0,
						end: node.end || 0,
					},
				};

				// Calcular posição para inserir atributos (após o nome do componente)
				const nameEnd = (node.name as t.JSXIdentifier).end || 0;

				jsxInjections.push({
					position: nameEnd,
					attributes: generateJsxDataAttributes(metadata),
					metadata,
				});

				result.detectedComponents.push({
					name: componentName,
					line,
					column,
					isJsx: true,
				});
			},

			// Detectar Factory Functions (legado/fallback)
			CallExpression(path: NodePath<t.CallExpression>) {
				if (!resolvedOptions.detectFactoryFunctions) return;

				const node = path.node;

				// Verificar se é uma chamada direta de função (não método)
				if (!t.isIdentifier(node.callee)) {
					return;
				}

				const name = node.callee.name;

				// Verificar se começa com maiúscula
				if (!/^[A-Z]/.test(name)) {
					return;
				}

				// Verificar se é um componente Jay JS
				if (!isJayJsComponent(name, resolvedOptions)) {
					return;
				}

				// IMPORTANTE: Verificar se NÃO está dentro de um JSXElement
				// Isso evita duplicação quando temos JSX que internamente usa factory functions
				if (path.findParent((p) => p.isJSXElement())) {
					return;
				}

				const { line, column } = getLineAndColumn(source, node.start || 0);
				const originalCall = source.substring(node.start || 0, node.end || 0);

				const metadata: InspectorComponentMetadata = {
					component: name,
					file: filename,
					line,
					column,
					isJsx: false,
					sourceLocation: {
						start: node.start || 0,
						end: node.end || 0,
					},
				};

				factoryFunctionCalls.push({
					originalCall,
					metadata,
					start: node.start || 0,
					end: node.end || 0,
				});

				result.detectedComponents.push({
					name,
					line,
					column,
					isJsx: false,
				});
			},
		});

		// Se nenhum componente foi encontrado, retornar null
		if (jsxInjections.length === 0 && factoryFunctionCalls.length === 0) {
			return result;
		}

		result.componentsCount = jsxInjections.length + factoryFunctionCalls.length;

		// Usar MagicString para modificar o código de forma segura
		const magicString = new MagicString(source);

		// Processar JSX injections (inserir atributos)
		// Ordenar por posição (descendente) para processar do final ao início
		jsxInjections.sort((a, b) => b.position - a.position);
		for (const injection of jsxInjections) {
			try {
				magicString.appendRight(injection.position, injection.attributes);
			} catch (error) {
				console.warn(
					`[Jay JS Inspector] Falha ao injetar atributos em ${injection.metadata.component} em ${filename}:${injection.metadata.line}`,
					error,
				);
			}
		}

		// Processar factory function calls (envolver com função de debug)
		// Ordenar por posição (descendente) para processar do final ao início
		factoryFunctionCalls.sort((a, b) => b.start - a.start);

		// Precisamos atualizar as posições após as injeções JSX
		// Como processamos de trás para frente, não há problema de offset
		for (const call of factoryFunctionCalls) {
			try {
				// Recalcular originalCall com base na posição atual
				const currentOriginalCall = magicString.slice(call.start, call.end);
				const debugCode = generateDebugCode(currentOriginalCall, call.metadata);
				magicString.overwrite(call.start, call.end, debugCode);
			} catch (error) {
				console.warn(
					`[Jay JS Inspector] Falha ao instrumentar ${call.metadata.component} em ${filename}:${call.metadata.line}`,
					error,
				);
			}
		}

		// Adicionar import da função de debug apenas se houver factory functions
		if (factoryFunctionCalls.length > 0) {
			magicString.prepend(DEBUG_IMPORT_STATEMENT);
		}

		const transformedCode = magicString.toString();

		// Validar que o código transformado é válido
		try {
			parse(transformedCode, {
				sourceType: "module",
				plugins: ["typescript", "jsx"],
			});
		} catch (validationError) {
			console.error(
				`[Jay JS Inspector] Código transformado inválido para ${filename}:`,
				validationError,
			);
			return result;
		}

		result.code = transformedCode;

		// Gerar sourcemap
		result.map = magicString.generateMap({
			source: filename,
			file: `${filename}.map`,
			includeContent: true,
		});

		return result;
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : String(error);
		console.error(`[Jay JS Inspector] Erro ao processar ${filename}: ${errorMessage}`);
		return result;
	}
}

/**
 * Verifica se um arquivo deve ser processado pelo transformer
 */
export function shouldTransformFile(filename: string): boolean {
	// Processar apenas arquivos TypeScript/JavaScript com JSX
	// IMPORTANTE: .js e .ts são ignorados pois geralmente não contêm JSX
	// Apenas .tsx e .jsx são processados
	const validExtensions = [".tsx", ".jsx"];
	const hasValidExtension = validExtensions.some((ext) => filename.endsWith(ext));

	if (!hasValidExtension) {
		return false;
	}

	// Ignorar arquivos de teste
	if (/\.(test|spec)\.[jt]sx?$/.test(filename)) {
		return false;
	}

	// Ignorar node_modules
	if (filename.includes("node_modules")) {
		return false;
	}

	// Ignorar arquivos compilados (dist, build, out)
	if (/[/\\](dist|build|out)[/\\]/.test(filename)) {
		return false;
	}

	// Ignorar arquivos do próprio devtools
	if (filename.includes("@jay-js/devtools") || filename.includes("packages/devtools")) {
		return false;
	}

	return true;
}

/**
 * Função de debug exportada para o runtime
 * Esta função será importada pelos arquivos transformados
 */
export function getDebugFunctionName(): string {
	return DEBUG_FUNCTION_NAME;
}

/**
 * Statement de import para a função de debug
 */
export function getDebugImportStatement(): string {
	return DEBUG_IMPORT_STATEMENT;
}
