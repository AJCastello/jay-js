/**
 * Inspector Panel - Click-to-Source para Jay JS DevTools
 *
 * Este módulo fornece funcionalidade de click-to-source para componentes Jay JS.
 * Detecta tanto JSX elements quanto factory functions e permite navegar
 * diretamente para o código fonte no editor.
 */

// Tipos
export type {
	InspectorComponentMetadata,
	InstrumentedCallExpression,
	TransformResult,
	TransformerOptions,
} from "./types.js";

// Transformer
export {
	transformJsxSource,
	shouldTransformFile,
	isJayJsComponent,
	getLineAndColumn,
	getDebugFunctionName,
	getDebugImportStatement,
	JAYJS_KNOWN_COMPONENTS,
} from "./transformer.js";

// Panel
export { InspectorPanel } from "./panel.js";
