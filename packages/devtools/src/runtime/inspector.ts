/**
 * Função de instrumentação do Inspector para runtime
 *
 * Esta função é injetada nos arquivos transformados pelo transformer.
 * Ela adiciona data attributes aos elementos para habilitar click-to-source.
 */

import type { InspectorComponentMetadata } from "../panels/inspector/types.js";

/**
 * Data attribute names usados pelo inspector
 */
const DATA_ATTRS = {
	COMPONENT: "data-jayjs-component",
	FILE: "data-jayjs-file",
	LINE: "data-jayjs-line",
	COLUMN: "data-jayjs-column",
	IS_JSX: "data-jayjs-jsx",
} as const;

/**
 * Função de debug que instrumenta elementos com metadados
 *
 * Esta função é importada automaticamente pelo código transformado.
 * Ela recebe o resultado de uma chamada de componente (seja JSX ou factory function)
 * e adiciona data attributes para o inspector.
 *
 * @param element - O elemento retornado pelo componente
 * @param metadata - Metadados sobre a localização do componente no código fonte
 * @returns O mesmo elemento, com data attributes adicionados
 */
export function __jayjs_inspector__<T extends Node | null | undefined>(
	element: T,
	metadata: InspectorComponentMetadata,
): T {
	// Se o elemento não for um Node válido, retornar como está
	if (!element || !(element instanceof Node)) {
		return element;
	}

	// Se for um Element, adicionar data attributes
	if (element instanceof Element) {
		element.setAttribute(DATA_ATTRS.COMPONENT, metadata.component);
		element.setAttribute(DATA_ATTRS.FILE, metadata.file);
		element.setAttribute(DATA_ATTRS.LINE, String(metadata.line));
		element.setAttribute(DATA_ATTRS.COLUMN, String(metadata.column));
		element.setAttribute(DATA_ATTRS.IS_JSX, String(metadata.isJsx));
	}

	// Se for um DocumentFragment, instrumentar o primeiro elemento filho
	if (element instanceof DocumentFragment && element.firstElementChild) {
		element.firstElementChild.setAttribute(DATA_ATTRS.COMPONENT, metadata.component);
		element.firstElementChild.setAttribute(DATA_ATTRS.FILE, metadata.file);
		element.firstElementChild.setAttribute(DATA_ATTRS.LINE, String(metadata.line));
		element.firstElementChild.setAttribute(DATA_ATTRS.COLUMN, String(metadata.column));
		element.firstElementChild.setAttribute(DATA_ATTRS.IS_JSX, String(metadata.isJsx));
	}

	return element;
}

/**
 * Extrai metadados de um elemento instrumentado
 */
export function getInspectorMetadata(element: Element): InspectorComponentMetadata | null {
	const component = element.getAttribute(DATA_ATTRS.COMPONENT);
	const file = element.getAttribute(DATA_ATTRS.FILE);
	const line = element.getAttribute(DATA_ATTRS.LINE);
	const column = element.getAttribute(DATA_ATTRS.COLUMN);
	const isJsx = element.getAttribute(DATA_ATTRS.IS_JSX);

	if (!component || !file || !line || !column) {
		return null;
	}

	return {
		component,
		file,
		line: Number.parseInt(line, 10),
		column: Number.parseInt(column, 10),
		isJsx: isJsx === "true",
	};
}

/**
 * Verifica se um elemento foi instrumentado pelo inspector
 */
export function isInspectorInstrumented(element: Element): boolean {
	return element.hasAttribute(DATA_ATTRS.COMPONENT);
}

/**
 * Encontra o elemento instrumentado mais próximo (inclusive o próprio elemento)
 */
export function findInstrumentedElement(element: Element | null): Element | null {
	while (element) {
		if (isInspectorInstrumented(element)) {
			return element;
		}
		element = element.parentElement;
	}
	return null;
}

/**
 * Data attributes exportados para uso externo
 */
export const INSPECTOR_DATA_ATTRS = DATA_ATTRS;
