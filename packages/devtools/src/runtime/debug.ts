/**
 * Debug wrapper para componentes JSX
 *
 * Esta função faz o wrapping de componentes JSX/factory functions e
 * registra os metadados no InspectorPanel para habilitar click-to-source.
 */

import type { InspectorComponentMetadata } from "../panels/inspector/types.js";

/**
 * Interface global para o devtools runtime
 */
declare global {
	interface Window {
		__jayjsDevtools?: {
			registerElement: (element: HTMLElement, metadata: InspectorComponentMetadata) => void;
		};
		__jayjs_debug__?: typeof __jayjs_debug__;
	}
}

/**
 * Debug wrapper para componentes JSX.
 * Instrumentado pelo transformer durante dev build.
 *
 * Esta função wrappa um componente e automaticamente registra o elemento
 * DOM resultante no devtools para inspeção.
 *
 * @example
 * ```typescript
 * // Original code:
 * const button = createButton({ label: "Click me" });
 *
 * // After transformation:
 * const button = __jayjs_debug__(
 *   () => createButton({ label: "Click me" }),
 *   { component: "createButton", file: "app.tsx", line: 10, column: 5, isJsx: false }
 * )();
 * ```
 *
 * @param fn - Função do componente original
 * @param meta - Metadados do componente (file, line, column, name)
 * @returns Função wrapped que registra o elemento resultante
 */
export function __jayjs_debug__<T extends (...args: any[]) => any>(
	fn: T,
	meta: InspectorComponentMetadata,
): T {
	// Noop em produção ou se devtools não carregado
	if (typeof window === "undefined" || !window.__jayjsDevtools) {
		return fn;
	}

	const wrapped = (...args: Parameters<T>): ReturnType<T> => {
		const result = fn(...args);

		// Verificar se resultado é um elemento DOM e registrar
		registerElement(result, meta);

		return result;
	};

	// Preservar nome da função para debugging
	Object.defineProperty(wrapped, "name", {
		value: fn.name || meta.component,
		writable: false,
		configurable: true,
	});

	// Preservar length da função
	Object.defineProperty(wrapped, "length", {
		value: fn.length,
		writable: false,
		configurable: true,
	});

	return wrapped as T;
}

/**
 * Registra um elemento (ou elementos de um array/fragment) no devtools
 */
function registerElement(result: unknown, meta: InspectorComponentMetadata): void {
	if (!window.__jayjsDevtools) return;

	// Verificar se resultado é um elemento DOM
	if (result instanceof HTMLElement) {
		window.__jayjsDevtools.registerElement(result, meta);
	}
	// Se for DocumentFragment, registrar primeiro filho
	else if (result instanceof DocumentFragment && result.firstElementChild instanceof HTMLElement) {
		window.__jayjsDevtools.registerElement(result.firstElementChild, meta);
	}
	// Se for array de elementos, registrar cada um
	else if (Array.isArray(result)) {
		for (const item of result) {
			if (item instanceof HTMLElement) {
				window.__jayjsDevtools.registerElement(item, meta);
			}
		}
	}
}

/**
 * Versão inline para uso direto sem wrapping de função
 *
 * Útil quando o componente é uma expressão direta ao invés de uma chamada de função.
 *
 * @example
 * ```typescript
 * // Para elementos criados diretamente:
 * const div = __jayjs_debug_element__(
 *   document.createElement('div'),
 *   { component: 'div', file: 'app.tsx', line: 5, column: 1, isJsx: true }
 * );
 * ```
 */
export function __jayjs_debug_element__<T extends Node | null | undefined>(
	element: T,
	meta: InspectorComponentMetadata,
): T {
	// Noop se devtools não carregado
	if (typeof window === "undefined" || !window.__jayjsDevtools) {
		return element;
	}

	registerElement(element, meta);
	return element;
}

/**
 * Check if debug wrapper is available
 */
export function isDebugAvailable(): boolean {
	return typeof window !== "undefined" && !!window.__jayjsDevtools;
}

// Expor para uso global (permite que código transformado use sem import)
if (typeof window !== "undefined") {
	window.__jayjs_debug__ = __jayjs_debug__;
	(window as any).__jayjs_debug_element__ = __jayjs_debug_element__;
}
