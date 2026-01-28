/**
 * Tipos para o Inspector Panel do Jay JS DevTools
 */

/**
 * Metadados de um componente instrumentado para click-to-source
 */
export interface InspectorComponentMetadata {
	/** Nome do componente (ex: 'Box', 'Button') */
	component: string;

	/** Caminho do arquivo onde o componente é usado */
	file: string;

	/** Número da linha no arquivo */
	line: number;

	/** Número da coluna no arquivo */
	column: number;

	/** Se é um elemento JSX (true) ou factory function (false) */
	isJsx: boolean;

	/** Props passados para o componente (opcional) */
	props?: Record<string, unknown>;

	/** Localização no código fonte */
	sourceLocation?: {
		start: number;
		end: number;
	};
}

/**
 * Call expression instrumentada detectada no AST
 */
export interface InstrumentedCallExpression {
	/** Código original da chamada do componente */
	originalCall: string;

	/** Metadados para injetar no elemento */
	metadata: InspectorComponentMetadata;

	/** Posição inicial no código fonte */
	start: number;

	/** Posição final no código fonte */
	end: number;
}

/**
 * Resultado da transformação de um arquivo
 */
export interface TransformResult {
	/** Código transformado ou null se não houve alteração */
	code: string | null;

	/** Sourcemap gerado (se aplicável) */
	map?: unknown;

	/** Número de componentes instrumentados */
	componentsCount: number;

	/** Componentes detectados (para debug) */
	detectedComponents: Array<{
		name: string;
		line: number;
		column: number;
		isJsx: boolean;
	}>;
}

/**
 * Opções do transformer
 */
export interface TransformerOptions {
	/** Habilitar detecção de JSX elements */
	detectJsx?: boolean;

	/** Habilitar detecção de factory functions (legado) */
	detectFactoryFunctions?: boolean;

	/** Lista de componentes conhecidos do Jay JS */
	knownComponents?: string[];

	/** Detectar componentes customizados via PascalCase */
	detectCustomComponents?: boolean;

	/** Detectar elementos HTML nativos (div, h3, span, etc.) - default: true */
	detectHtmlElements?: boolean;
}
